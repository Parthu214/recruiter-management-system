import Application from '../models/Application.js';
import Job from '../models/Job.js';
import Company from '../models/Company.js';
import Interview from '../models/Interview.js';

export const applyToJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Resume file is required' });
    }

    // Check if already applied
    const existing = await Application.findOne({
      job_id: jobId,
      candidate_id: req.user.id
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already applied to this job' });
    }

    // Verify job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const resumeUrl = `/uploads/${req.file.filename}`;

    const application = await Application.create({
      job_id: jobId,
      candidate_id: req.user.id,
      resume_url: resumeUrl,
      status: 'Applied'
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application: {
        id: application._id,
        job_id: application.job_id,
        candidate_id: application.candidate_id,
        status: application.status,
        resume_url: application.resume_url,
        applied_at: application.createdAt,
        updated_at: application.updatedAt
      }
    });
  } catch (error) {
    console.error('Apply to job error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidate_id: req.user.id })
      .populate({
        path: 'job_id',
        populate: {
          path: 'company_id',
          select: 'company_name'
        }
      })
      .sort({ createdAt: -1 });

    const formattedApplications = applications.map(app => ({
      id: app._id,
      job_id: app.job_id._id,
      candidate_id: app.candidate_id,
      status: app.status,
      resume_url: app.resume_url,
      applied_at: app.createdAt,
      updated_at: app.updatedAt,
      job_title: app.job_id.title,
      location: app.job_id.location,
      salary: app.job_id.salary,
      company_name: app.job_id.company_id.company_name
    }));

    res.json({
      success: true,
      applications: formattedApplications
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;

    // Verify job ownership
    const company = await Company.findOne({ recruiter_id: req.user.id });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const job = await Job.findOne({ _id: jobId, company_id: company._id });
    if (!job) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const applications = await Application.find({ job_id: jobId })
      .populate('candidate_id', 'name email')
      .sort({ createdAt: -1 });

    const formattedApplications = applications.map(app => ({
      id: app._id,
      job_id: app.job_id,
      candidate_id: app.candidate_id._id,
      status: app.status,
      resume_url: app.resume_url,
      applied_at: app.createdAt,
      updated_at: app.updatedAt,
      candidate_name: app.candidate_id.name,
      candidate_email: app.candidate_id.email
    }));

    res.json({
      success: true,
      applications: formattedApplications
    });
  } catch (error) {
    console.error('Get job applications error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    // Verify job ownership
    const application = await Application.findById(id).populate({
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

    application.status = status;
    await application.save();

    res.json({
      success: true,
      message: 'Application status updated',
      application: {
        id: application._id,
        job_id: application.job_id,
        candidate_id: application.candidate_id,
        status: application.status,
        resume_url: application.resume_url,
        applied_at: application.createdAt,
        updated_at: application.updatedAt
      }
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const withdrawApplication = async (req, res) => {
  try {
    const { id } = req.params;

    const application = await Application.findOne({ _id: id, candidate_id: req.user.id });
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    await Interview.deleteOne({ application_id: id });
    await Application.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Application withdrawn successfully'
    });
  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
