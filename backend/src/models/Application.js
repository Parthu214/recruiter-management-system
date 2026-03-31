import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  job_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  candidate_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'],
    default: 'Applied'
  },
  resume_url: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Ensure one application per candidate per job
applicationSchema.index({ job_id: 1, candidate_id: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
