import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Bus } from '../models/Bus';

export const getBuses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const buses = await Bus.find({ providerId }).populate('driverId');
    res.json({
      success: true,
      data: buses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to fetch buses',
    });
  }
};

export const createBus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { registrationNo, model, capacity, seatMapType, driverId } = req.body;

    if (!registrationNo || !model || !capacity || !seatMapType) {
      res.status(400).json({
        success: false,
        message: 'ERROR: All required fields must be provided',
      });
      return;
    }

    const bus = new Bus({
      registrationNo,
      model,
      capacity,
      seatMapType,
      providerId,
      driverId,
      status: 'active',
    });

    await bus.save();
    res.status(201).json({
      success: true,
      data: bus,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Registration number already exists',
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to create bus',
    });
  }
};

export const updateBus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { id } = req.params;
    const updates = req.body;

    const bus = await Bus.findOneAndUpdate(
      { _id: id, providerId },
      updates,
      { new: true, runValidators: true }
    );

    if (!bus) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Bus not found',
      });
      return;
    }

    res.json({
      success: true,
      data: bus,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to update bus',
    });
  }
};

export const updateBusStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { id } = req.params;
    const { status } = req.body;

    const bus = await Bus.findOneAndUpdate(
      { _id: id, providerId },
      { status },
      { new: true }
    );

    if (!bus) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Bus not found',
      });
      return;
    }

    res.json({
      success: true,
      data: bus,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to update bus status',
    });
  }
};

