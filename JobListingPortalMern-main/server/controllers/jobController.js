const Job = require("../models/Job");

// CREATE JOB (Employer only)
exports.createJob = async (req, res) => {
  try {
    const job = await Job.create({
      ...req.body,
      employer: req.user.id,
    });
    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL JOBS + ADVANCED SEARCH
exports.getJobs = async (req, res) => {
  try {
    const { keyword, location, jobType, experienceLevel, salaryMin, salaryMax, datePosted } = req.query;
    let query = {};

    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ];
    }
    if (location) {
      query.location = location;
    }
    if (jobType) {
      query.jobType = jobType;
    }
    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }
    if (salaryMin || salaryMax) {
      if (salaryMin && salaryMax) {
        query.$and = [
          { $or: [{ salaryMin: { $lte: parseInt(salaryMax) } }, { salaryMax: { $gte: parseInt(salaryMin) } }] }
        ];
      } else if (salaryMin) {
        query.$or = [
          { salaryMax: { $gte: parseInt(salaryMin) } },
          { salaryMin: { $gte: parseInt(salaryMin) } }
        ];
      } else if (salaryMax) {
        query.$or = [
          { salaryMin: { $lte: parseInt(salaryMax) } },
          { salaryMax: { $lte: parseInt(salaryMax) } }
        ];
      }
    }
    if (datePosted) {
      const now = new Date();
      let dateFilter = {};
      if (datePosted === "24h") {
        dateFilter = { $gte: new Date(now - 24 * 60 * 60 * 1000) };
      } else if (datePosted === "week") {
        dateFilter = { $gte: new Date(now - 7 * 24 * 60 * 60 * 1000) };
      } else if (datePosted === "month") {
        dateFilter = { $gte: new Date(now - 30 * 24 * 60 * 60 * 1000) };
      }
      if (Object.keys(dateFilter).length > 0) {
        query.createdAt = dateFilter;
      }
    }

    const jobs = await Job.find(query)
      .populate("employer", "name email companyName companyLogo")
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET EMPLOYER'S JOBS (Employer dashboard)
exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user.id })
      .populate("employer", "name email")
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE JOB (increment views)
exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      "employer",
      "name email companyName companyLogo companyCoverImage companyDescription companySize companyBenefits website"
    );
    if (!job) return res.status(404).json({ message: "Job not found" });
    
    // Increment views
    job.views = (job.views || 0) + 1;
    await job.save();
    
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET RECOMMENDED JOBS (based on past interactions + profile)
exports.getRecommendedJobs = async (req, res) => {
  try {
    const user = req.user;
    if (!user || user.role !== "jobseeker") {
      return res.status(403).json({ message: "Only job seekers can get recommendations" });
    }

    const User = require("../models/User");
    const Application = require("../models/Application");
    const SavedJob = require("../models/SavedJob");

    const userProfile = await User.findById(user.id).lean();
    const userSkills = (userProfile?.skills || []).filter(Boolean);

    // Collect past interactions: applied and saved jobs
    const [appliedDocs, savedDocs] = await Promise.all([
      Application.find({ applicant: user.id }).select("job").lean(),
      SavedJob.find({ user: user.id }).select("job").lean(),
    ]);

    const interactedJobIds = Array.from(
      new Set([
        ...appliedDocs.map((d) => d.job?.toString()).filter(Boolean),
        ...savedDocs.map((d) => d.job?.toString()).filter(Boolean),
      ])
    );

    // Helper utilities
    const countMap = (arr) => {
      const m = {};
      for (const v of arr) {
        if (!v) continue;
        m[v] = (m[v] || 0) + 1;
      }
      return m;
    };
    const topN = (map, n) => Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([k]) => k);

    // Derive preferences from interacted jobs
    let topJobTypes = [];
    let topLocations = [];
    let topExperienceLevels = [];
    let keywordRegexes = [];

    if (interactedJobIds.length) {
      const interactedJobs = await Job.find({ _id: { $in: interactedJobIds } }).lean();

      topJobTypes = topN(countMap(interactedJobs.map((j) => j.jobType)), 2);
      topLocations = topN(countMap(interactedJobs.map((j) => j.location)), 2);
      topExperienceLevels = topN(countMap(interactedJobs.map((j) => j.experienceLevel)), 2);

      // Extract frequent title keywords
      const stopWords = new Set([
        "the","and","for","with","from","this","that","into","your","you",
        "job","role","work","team","developer","engineer","manager","intern",
        "senior","junior","mid","level","software","remote","full","part",
      ]);
      const tokens = [];
      for (const j of interactedJobs) {
        const title = (j.title || "").toLowerCase();
        for (const t of title.split(/[^a-z0-9+.#]+/g)) {
          if (!t || t.length < 3) continue;
          if (stopWords.has(t)) continue;
          tokens.push(t);
        }
      }
      const topTokens = topN(countMap(tokens), 5);
      keywordRegexes = topTokens.map((t) => new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
    }

    // Skill regexes
    const skillRegexes = (userSkills || []).map(
      (s) => new RegExp(String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
    );

    // Build candidate query
    const orClauses = [];
    if (topJobTypes.length) orClauses.push({ jobType: { $in: topJobTypes } });
    if (topLocations.length) orClauses.push({ location: { $in: topLocations } });
    if (topExperienceLevels.length) orClauses.push({ experienceLevel: { $in: topExperienceLevels } });
    if (keywordRegexes.length) orClauses.push({ title: { $in: keywordRegexes } });
    if (skillRegexes.length) {
      orClauses.push({ title: { $in: skillRegexes } });
      orClauses.push({ description: { $in: skillRegexes } });
    }
    if (userProfile?.location) {
      orClauses.push({ location: userProfile.location });
    }

    const baseAnd = [];
    if (interactedJobIds.length) {
      baseAnd.push({ _id: { $nin: interactedJobIds } });
    }

    const finalQuery = orClauses.length ? { $and: [...baseAnd, { $or: orClauses }] } : (baseAnd.length ? { $and: baseAnd } : {});

    // Fetch candidates; if no signals, fallback to recent
    let candidates = await Job.find(finalQuery)
      .populate("employer", "name email companyName companyLogo")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const hasSignals = interactedJobIds.length || skillRegexes.length || (userProfile?.location ? 1 : 0);
    if (!candidates.length && !hasSignals) {
      // Nothing to go on: return recent jobs
      const recent = await Job.find(baseAnd.length ? { $and: baseAnd } : {})
        .populate("employer", "name email companyName companyLogo")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();
      return res.json(recent);
    }

    // Score and rank candidates
    const setHas = (arr, v) => Array.isArray(arr) && arr.includes(v);
    const scoreJob = (j) => {
      let score = 0;
      if (setHas(topJobTypes, j.jobType)) score += 3;
      if (setHas(topLocations, j.location)) score += 3;
      if (setHas(topExperienceLevels, j.experienceLevel)) score += 2;
      if (userProfile?.location && j.location === userProfile.location) score += 2;

      const title = (j.title || "");
      const desc = (j.description || "");
      for (const rx of keywordRegexes) {
        if (rx.test(title)) score += 1;
      }
      for (const rx of skillRegexes) {
        if (rx.test(title) || rx.test(desc)) score += 1;
      }
      return score;
    };

    candidates = candidates
      .map((j) => ({ j, s: scoreJob(j) }))
      .filter(({ s }) => s > 0 || hasSignals) // keep some results when we have signals
      .sort((a, b) => b.s - a.s || new Date(b.j.createdAt) - new Date(a.j.createdAt))
      .slice(0, 10)
      .map(({ j }) => j);

    // If still empty, fallback to recent minus interacted
    if (!candidates.length) {
      candidates = await Job.find(baseAnd.length ? { $and: baseAnd } : {})
        .populate("employer", "name email companyName companyLogo")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();
    }

    res.json(candidates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE JOB
exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.employer.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedJob);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE JOB
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.employer.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await job.deleteOne();
    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
