import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Driver } from '../models/Driver';

export const getDrivers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const drivers = await Driver.find({ providerId }).populate('busId');
    res.json({
      success: true,
      data: drivers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to fetch drivers',
    });
  }
};

export const createDriver = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { name, cnic, phone, licenseNo, busId } = req.body;

    if (!name || !cnic || !phone || !licenseNo) {
      res.status(400).json({
        success: false,
        message: 'ERROR: All fields are required',
      });
      return;
    }

    // CNIC validation
    const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
    if (!cnicRegex.test(cnic)) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Invalid CNIC format',
      });
      return;
    }

    const driver = new Driver({
      name,
      cnic,
      phone,
      licenseNo,
      providerId,
      busId,
      status: 'active',
    });

    await driver.save();
    res.status(201).json({
      success: true,
      data: driver,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: 'ERROR: CNIC already exists',
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to create driver',
    });
  }
};

export const updateDriver = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { id } = req.params;
    const updates = req.body;

    const driver = await Driver.findOneAndUpdate(
      { _id: id, providerId },
      updates,
      { new: true, runValidators: true }
    );

    if (!driver) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Driver not found',
      });
      return;
    }

    res.json({
      success: true,
      data: driver,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to update driver',
    });
  }
};

export const updateDriverStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { id } = req.params;
    const { status } = req.body;

    const driver = await Driver.findOneAndUpdate(
      { _id: id, providerId },
      { status },
      { new: true }
    );

    if (!driver) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Driver not found',
      });
      return;
    }

    res.json({
      success: true,
      data: driver,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to update driver status',
    });
  }
};

