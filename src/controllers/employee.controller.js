const Employee = require("../models/Employee");
const User = require("../models/User");

exports.create = async (req, res, next) => {
  try {
    const data = req.body;
    data.createdBy = req.user._id;
    const emp = await Employee.create({
      ...data,
      joinedAt: new Date(data.joinedAt),
    });
    await User.findByIdAndUpdate(req.user._id, {
      $push: { employees: emp._id },
    });
    res.status(201).json(emp);
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("employees");
    const emp = await Employee.find({
      _id: { $in: user.employees },
    }).sort({ createdAt: -1 });
    res.json(emp);
  } catch (err) {
    next(err);
  }
};

exports.get = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.employees.includes(req.params.id) && req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: "Not found" });
    res.json(emp);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.employees.includes(req.params.id) && req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });
    const emp = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(emp);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.employees.includes(req.params.id) && req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });
    await Employee.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};
