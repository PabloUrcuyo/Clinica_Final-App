import { Movements } from '../models/inventory_movement.model.js';
export const MovementsController = {
  async list(req,res){ res.json(await Movements.all()); },
  async create(req,res){ res.status(201).json(await Movements.create(req.body)); },
};
