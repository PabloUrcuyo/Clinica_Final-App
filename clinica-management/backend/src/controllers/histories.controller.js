import { Histories } from '../models/history.model.js';
export const HistoriesController = {
  async list(req, res) { 
    try {
      const histories = await Histories.all();
      res.json(histories);
    } catch (error) {
      console.error('Error fetching histories:', error);
      res.status(500).json({ error: 'Error fetching histories' });
    }
  },
  async create(req, res) { 
    try {
      // Construir las notas con toda la información del formulario
      const { patient_id, diagnosis, treatment, symptoms, medications, notes, visit_date } = req.body;
      
      const fullNotes = [
        symptoms ? `Síntomas: ${symptoms}` : '',
        diagnosis ? `Diagnóstico: ${diagnosis}` : '',
        treatment ? `Tratamiento: ${treatment}` : '',
        medications ? `Medicamentos: ${medications}` : '',
        notes ? `Notas adicionales: ${notes}` : '',
        visit_date ? `Fecha de consulta: ${visit_date}` : ''
      ].filter(Boolean).join('\n\n');

      const historyData = {
        patient_id: parseInt(patient_id),
        doctor_id: 1, // Por defecto asignar al primer doctor
        notes: fullNotes
      };

      const history = await Histories.create(historyData);
      res.status(201).json(history);
    } catch (error) {
      console.error('Error creating history:', error);
      res.status(500).json({ error: 'Error creating history' });
    }
  },
  async update(req, res) {
    try {
      const { id } = req.params;
      const { patient_id, diagnosis, treatment, symptoms, medications, notes, visit_date } = req.body;
      
      const fullNotes = [
        symptoms ? `Síntomas: ${symptoms}` : '',
        diagnosis ? `Diagnóstico: ${diagnosis}` : '',
        treatment ? `Tratamiento: ${treatment}` : '',
        medications ? `Medicamentos: ${medications}` : '',
        notes ? `Notas adicionales: ${notes}` : '',
        visit_date ? `Fecha de consulta: ${visit_date}` : ''
      ].filter(Boolean).join('\n\n');

      const historyData = {
        patient_id: parseInt(patient_id),
        doctor_id: 1,
        notes: fullNotes
      };

      const history = await Histories.update(id, historyData);
      res.json(history);
    } catch (error) {
      console.error('Error updating history:', error);
      res.status(500).json({ error: 'Error updating history' });
    }
  }
};
