import Interview from '../models/Interview.js';
import Application from '../models/Application.js';
import { generateInterviewQuestions } from '../services/interviewService.js';

export async function startInterview(req, res, next) {
  try {
    const { applicationId } = req.params;

    const application = await Application.findOne({
      _id: applicationId,
      userId: req.user.id,
    });
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    let interview = await Interview.findOne({
      applicationId,
      userId: req.user.id,
      status: 'in_progress',
    });

    if (interview) {
      return res.status(200).json({
        success: true,
        data: { interviewId: interview._id, resumed: true },
      });
    }

    // Clear previous interview transcripts for this application to prevent orphaned records
    await Interview.deleteMany({
      applicationId,
      userId: req.user.id,
    });

    const questionTexts = await generateInterviewQuestions(application);

    interview = await Interview.create({
      applicationId,
      userId: req.user.id,
      questions: questionTexts.map(q => ({ questionText: q })),
      status: 'in_progress',
    });

    res.status(201).json({
      success: true,
      data: { interviewId: interview._id, resumed: false },
    });
  } catch (error) {
    next(error);
  }
}

export async function getInterview(req, res, next) {
  try {
    const interview = await Interview.findOne({
      _id: req.params.interviewId,
      userId: req.user.id,
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    res.status(200).json({ success: true, data: interview });
  } catch (error) {
    next(error);
  }
}

export async function getInterviewsByApplication(req, res, next) {
  try {
    const interviews = await Interview.find({
      applicationId: req.params.applicationId,
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: interviews.length,
      data: interviews,
    });
  } catch (error) {
    next(error);
  }
}
