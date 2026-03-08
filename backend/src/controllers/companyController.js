import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Interview from '../models/Interview.js';

export const getMyCompany = async (req, res) => {
  try {
    const company = await Company.findOne({ recruiter_id: req.user.id });

    if (!company) {
      return res.json({
        success: true,
        company: null,
        message: 'No company profile found'
      });
    }

    res.json({
      success: true,
      company: {
        id: company._id,
        recruiter_id: company.recruiter_id,
        company_name: company.company_name,
        description: company.description,
        created_at: company.createdAt,
        updated_at: company.updatedAt
      }
    });
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createCompany = async (req, res) => {
  try {
    const { company_name, description } = req.body;

    // Check if company already exists
    const existing = await Company.findOne({ recruiter_id: req.user.id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Company profile already exists' });
    }

    const company = await Company.create({
      recruiter_id: req.user.id,
      company_name,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Company profile created successfully',
      company: {
        id: company._id,
        recruiter_id: company.recruiter_id,
        company_name: company.company_name,
        description: company.description,
        created_at: company.createdAt,
        updated_at: company.updatedAt
      }
    });
  } catch (error) {
    console.error('Create company error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const { company_name, description } = req.body;

    // Verify ownership
    const company = await Company.findOne({ _id: id, recruiter_id: req.user.id });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    company.company_name = company_name;
    company.description = description;
    await company.save();

    res.json({
      success: true,
      message: 'Company updated successfully',
      company: {
        id: company._id,
        recruiter_id: company.recruiter_id,
        company_name: company.company_name,
        description: company.description,
        created_at: company.createdAt,
        updated_at: company.updatedAt
      }
    });
  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;

    const company = await Company.findOne({ _id: id, recruiter_id: req.user.id });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const jobIds = await Job.find({ company_id: id }).distinct('_id');
    const appIds = await Application.find({ job_id: { $in: jobIds } }).distinct('_id');
    await Interview.deleteMany({ application_id: { $in: appIds } });
    await Application.deleteMany({ job_id: { $in: jobIds } });
    await Job.deleteMany({ company_id: id });
    await Company.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Company deleted successfully'
    });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
