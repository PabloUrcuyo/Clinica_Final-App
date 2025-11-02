import { Branches } from '../models/branch.model.js';
export const BranchesController = {
  async list(req,res){ res.json(await Branches.all()); },
  async create(req,res){ res.status(201).json(await Branches.create(req.body)); },
  async update(req,res){ res.json(await Branches.update(Number(req.params.id), req.body)); },
  async remove(req,res){ await Branches.remove(Number(req.params.id)); res.status(204).end(); },
};
