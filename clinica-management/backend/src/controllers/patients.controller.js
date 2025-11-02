import { Patients } from '../models/patient.model.js';
export const PatientsController = {
  async list(req,res){ res.json(await Patients.all()); },
  async create(req,res){ res.status(201).json(await Patients.create(req.body)); },
  async update(req,res){ res.json(await Patients.update(Number(req.params.id), req.body)); },
  async remove(req,res){ await Patients.remove(Number(req.params.id)); res.status(204).end(); },
};
