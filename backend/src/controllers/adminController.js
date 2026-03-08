import User from '../models/User.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Interview from '../models/Interview.js';

export const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const query = {};
    
    if (role) {
      query.role = role;
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    const formattedUsers = users.map(user => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isApproved: user.is_approved,
      created_at: user.createdAt
    }));

    res.json({
      success: true,
      users: formattedUsers
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const approveRecruiter = async (req, res) => {
  try {
    const { id } = req.params;
    const { isApproved } = req.body;

    // Verify user is recruiter
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role !== 'recruiter') {
      return res.status(400).json({ success: false, message: 'User is not a recruiter' });
    }

    user.is_approved = isApproved;
    await user.save();

    res.json({
      success: true,
      message: `Recruiter ${isApproved ? 'approved' : 'blocked'} successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.is_approved
      }
    });
  } catch (error) {
    console.error('Approve recruiter error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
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
      recruiter_name: job.company_id.recruiter_id?.name
    }));

    res.json({
      success: true,
      jobs: formattedJobs
    });
  } catch (error) {
    console.error('Get all jobs error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getStats = async (req, res) => {
  try {
    const [totalUsers, totalJobs, totalApplications, approvedRecruiters] = await Promise.all([
      User.countDocuments(),
      Job.countDocuments(),
      Application.countDocuments(),
      User.countDocuments({ role: 'recruiter', is_approved: true })
    ]);

    const stats = {
      totalUsers,
      totalJobs,
      totalApplications,
      approvedRecruiters
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate({
        path: 'job_id',
        populate: {
          path: 'company_id',
          select: 'company_name'
        }
      })
      .populate('candidate_id', 'name')
      .sort({ createdAt: -1 });

    const formattedApplications = applications.map(app => ({
      id: app._id,
      job_id: app.job_id._id,
      candidate_id: app.candidate_id._id,
      status: app.status,
      resume_url: app.resume_url,
      applied_at: app.createdAt,
      updated_at: app.updatedAt,
      job_title: app.job_id.title,
      candidate_name: app.candidate_id.name,
      company_name: app.job_id.company_id.company_name
    }));

    res.json({
      success: true,
      applications: formattedApplications
    });
  } catch (error) {
    console.error('Get all applications error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, isApproved } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) {
      if (!['admin', 'recruiter', 'candidate'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Invalid role' });
      }
      user.role = role;
    }
    if (user.role === 'recruiter' && isApproved !== undefined) user.is_approved = isApproved;
    await user.save();

    res.json({
      success: true,
      message: 'User updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.is_approved,
        created_at: user.createdAt
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent deleting self
    if (id === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
    }

    await User.findByIdAndDelete(id);
    // Cascade: Company, Jobs, Applications will need cleanup - Mongoose doesn't cascade by default
    // Delete company if recruiter
    if (user.role === 'recruiter') {
      const company = await Company.findOne({ recruiter_id: id });
      if (company) {
        await Job.deleteMany({ company_id: company._id });
        await Company.findByIdAndDelete(company._id);
      }
    }
    await Application.deleteMany({ candidate_id: id });

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const appIds = await Application.find({ job_id: id }).distinct('_id');
    await Interview.deleteMany({ application_id: { $in: appIds } });
    await Application.deleteMany({ job_id: id });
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
