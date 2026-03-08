import Interview from '../models/Interview.js';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import Company from '../models/Company.js';

export const scheduleInterview = async (req, res) => {
  try {
    const { applicationId, interviewDate, mode, notes } = req.body;

    // Verify application ownership (recruiter owns the job)
    const application = await Application.findById(applicationId).populate({
      path: 'job_id',
      populate: {
        path: 'company_id'
      }
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const company = await Company.findOne({ recruiter_id: req.user.id });
    if (!company || application.job_id.company_id._id.toString() !== company._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Check if interview already exists
    let interview = await Interview.findOne({ application_id: applicationId });
    
    if (interview) {
      // Update existing
      interview.interview_date = interviewDate;
      interview.mode = mode;
      interview.notes = notes;
      await interview.save();
    } else {
      // Create new
      interview = await Interview.create({
        application_id: applicationId,
        interview_date: interviewDate,
        mode,
        notes
      });
    }

    // Update application status to Interview
    application.status = 'Interview';
    await application.save();

    res.json({
      success: true,
      message: 'Interview scheduled successfully',
      interview: {
        id: interview._id,
        application_id: interview.application_id,
        interview_date: interview.interview_date,
        mode: interview.mode,
        notes: interview.notes,
        created_at: interview.createdAt
      }
    });
  } catch (error) {
    console.error('Schedule interview error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getInterviewByApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const interview = await Interview.findOne({ application_id: applicationId });

    if (!interview) {
      return res.json({
        success: true,
        interview: null,
        message: 'No interview scheduled'
      });
    }

    res.json({
      success: true,
      interview: {
        id: interview._id,
        application_id: interview.application_id,
        interview_date: interview.interview_date,
        mode: interview.mode,
        notes: interview.notes,
        created_at: interview.createdAt
      }
    });
  } catch (error) {
    console.error('Get interview error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getMyInterviews = async (req, res) => {
  try {
    const applications = await Application.find({ candidate_id: req.user.id })
      .populate({
        path: 'job_id',
        populate: {
          path: 'company_id',
          select: 'company_name'
        }
      });

    const applicationIds = applications.map(app => app._id);
    const interviews = await Interview.find({ application_id: { $in: applicationIds } })
      .populate({
        path: 'application_id',
        populate: {
          path: 'job_id',
          populate: {
            path: 'company_id',
            select: 'company_name'
          }
        }
      })
      .sort({ interview_date: 1 });

    const formattedInterviews = interviews.map(interview => ({
      id: interview._id,
      application_id: interview.application_id._id,
      interview_date: interview.interview_date,
      mode: interview.mode,
      notes: interview.notes,
      created_at: interview.createdAt,
      application_status: interview.application_id.status,
      job_title: interview.application_id.job_id.title,
      company_name: interview.application_id.job_id.company_id.company_name
    }));

    res.json({
      success: true,
      interviews: formattedInterviews
    });
  } catch (error) {
    console.error('Get my interviews error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateInterview = async (req, res) => {
  try {
    const { id } = req.params;
    const { interviewDate, mode, notes } = req.body;

    // Verify ownership
    const interview = await Interview.findById(id).populate({
      path: 'application_id',
      populate: {
        path: 'job_id',
        populate: {
          path: 'company_id'
        }
      }
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    const company = await Company.findOne({ recruiter_id: req.user.id });
    if (!company || interview.application_id.job_id.company_id._id.toString() !== company._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    interview.interview_date = interviewDate;
    interview.mode = mode;
    interview.notes = notes;
    await interview.save();

    res.json({
      success: true,
      message: 'Interview updated successfully',
      interview: {
        id: interview._id,
        application_id: interview.application_id,
        interview_date: interview.interview_date,
        mode: interview.mode,
        notes: interview.notes,
        created_at: interview.createdAt
      }
    });
  } catch (error) {
    console.error('Update interview error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteInterview = async (req, res) => {
  try {
    const { id } = req.params;

    const interview = await Interview.findById(id).populate({
      path: 'application_id',
      populate: {
        path: 'job_id',
        populate: { path: 'company_id' }
      }
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    const company = await Company.findOne({ recruiter_id: req.user.id });
    if (!company || interview.application_id.job_id.company_id._id.toString() !== company._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Application.findByIdAndUpdate(interview.application_id._id, { status: 'Shortlisted' });
    await Interview.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Interview cancelled successfully'
    });
  } catch (error) {
    console.error('Delete interview error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
