import { Employees } from '../models/employee.model.js';
export const EmployeesController = {
  async list(req,res){ res.json(await Employees.all()); },
  async create(req,res){ res.status(201).json(await Employees.create(req.body)); },
  async update(req,res){ res.json(await Employees.update(Number(req.params.id), req.body)); },
  async remove(req,res){ await Employees.remove(Number(req.params.id)); res.status(204).end(); },
};
