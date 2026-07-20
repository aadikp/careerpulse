import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import Resume from '../models/Resume.js';
import { generateGapAnalysis } from '../services/gapAnalysis.js';

export async function createApplication(req, res, next) {
  try {
    const { companyName, roleTitle, jdText } = req.body;

    if (!companyName || !roleTitle || !jdText) {
      return res.status(400).json({ success: false, message: 'Please provide companyName, roleTitle, and jdText' });
    }

    const resume = await Resume.findOne({ userId: req.user.id });
    if (!resume || !resume.chunks || resume.chunks.length === 0) {
      return res.status(400).json({ success: false, message: 'Please upload a resume first.' });
    }

    const gapAnalysis = await generateGapAnalysis(jdText, resume.chunks);

    const application = await Application.create({
      userId: req.user.id,
      companyName,
      roleTitle,
      jdText,
      gapAnalysis,
      stage: 'applied'
    });

    res.status(201).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
}

export async function getApplications(req, res, next) {
  try {
    const applications = await Application.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
}

export async function getApplicationStats(req, res, next) {
  try {
    const applications = await Application.find({ userId: req.user.id })
      .select('stage gapAnalysis.matchScore createdAt companyName')
      .sort({ createdAt: 1 })
      .lean();

    const stageCounts = {
      applied: 0,
      interviewing: 0,
      offered: 0,
      rejected: 0
    };

    let totalScore = 0;
    const trendData = [];

    applications.forEach(app => {
      if (stageCounts[app.stage] !== undefined) {
        stageCounts[app.stage]++;
      }

      const score = app.gapAnalysis?.matchScore || 0;
      totalScore += score;
      
      trendData.push({
        date: app.createdAt.toISOString().split('T')[0],
        score: score,
        company: app.companyName
      });
    });

    const averageScore = applications.length > 0 
      ? Math.round(totalScore / applications.length) 
      : 0;

    res.status(200).json({
      success: true,
      data: {
        totalApplications: applications.length,
        stageCounts,
        averageScore,
        trendData
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getApplicationById(req, res, next) {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateApplication(req, res, next) {
  try {
    const { stage, notes, deadline } = req.body;

    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: { stage, notes, deadline } },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteApplication(req, res, next) {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Cascade delete any mock interviews associated with this application
    await Interview.deleteMany({ applicationId: application._id });

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
}
