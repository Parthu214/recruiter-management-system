import Job from '../models/Job.js';
import Company from '../models/Company.js';
import User from '../models/User.js';

export const getAllJobs = async (req, res) => {
  try {
    const { search, location } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const jobs = await Job.find(query)
      .populate({
        path: 'company_id',
        populate: {
          path: 'recruiter_id',
          select: 'name'
        }
      })
      .sort({ createdAt: -1 });

    const formattedJobs = jobs.map(job => ({
      id: job._id,
      company_id: job.company_id._id,
      title: job.title,
      description: job.description,
      location: job.location,
      salary: job.salary,
      created_at: job.createdAt,
      updated_at: job.updatedAt,
      company_name: job.company_id.company_name,
      company_description: job.company_id.description,
      recruiter_name: job.company_id.recruiter_id?.name
    }));

    res.json({
      success: true,
      jobs: formattedJobs
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id).populate({
      path: 'company_id',
      populate: {
        path: 'recruiter_id',
        select: 'name'
      }
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    res.json({
      success: true,
      job: {
        id: job._id,
        company_id: job.company_id._id,
        title: job.title,
        description: job.description,
        location: job.location,
        salary: job.salary,
        created_at: job.createdAt,
        updated_at: job.updatedAt,
        company_name: job.company_id.company_name,
        company_description: job.company_id.description,
        recruiter_name: job.company_id.recruiter_id?.name
      }
    });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createJob = async (req, res) => {
  try {
    const { title, description, location, salary } = req.body;

    // Get company ID for this recruiter
    const company = await Company.findOne({ recruiter_id: req.user.id });
    if (!company) {
      return res.status(400).json({ success: false, message: 'Please create a company profile first' });
    }

    const job = await Job.create({
      company_id: company._id,
      title,
      description,
      location,
      salary
    });

    res.status(201).json({
      success: true,
      message: 'Job posted successfully',
      job: {
        id: job._id,
        company_id: job.company_id,
        title: job.title,
        description: job.description,
        location: job.location,
        salary: job.salary,
        created_at: job.createdAt,
        updated_at: job.updatedAt
      }
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, location, salary } = req.body;

    // Verify ownership
    const company = await Company.findOne({ recruiter_id: req.user.id });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const job = await Job.findOne({ _id: id, company_id: company._id });
    if (!job) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    job.title = title;
    job.description = description;
    job.location = location;
    job.salary = salary;
    await job.save();

    res.json({
      success: true,
      message: 'Job updated successfully',
      job: {
        id: job._id,
        company_id: job.company_id,
        title: job.title,
        description: job.description,
        location: job.location,
        salary: job.salary,
        created_at: job.createdAt,
        updated_at: job.updatedAt
      }
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const company = await Company.findOne({ recruiter_id: req.user.id });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const job = await Job.findOne({ _id: id, company_id: company._id });
    if (!job) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Job.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getJobsByCompany = async (req, res) => {
  try {
    const { companyId } = req.params;

    const jobs = await Job.find({ company_id: companyId }).sort({ createdAt: -1 });

    const formattedJobs = jobs.map(job => ({
      id: job._id,
      company_id: job.company_id,
      title: job.title,
      description: job.description,
      location: job.location,
      salary: job.salary,
      created_at: job.createdAt,
      updated_at: job.updatedAt
    }));

    res.json({
      success: true,
      jobs: formattedJobs
    });
  } catch (error) {
    console.error('Get company jobs error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
