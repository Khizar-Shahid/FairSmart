import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Route } from '../models/Route';
import { Stop } from '../models/Stop';

export const getRoutes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const routes = await Route.find({ providerId });
    const routesWithStops = await Promise.all(
      routes.map(async (route) => {
        const stops = await Stop.find({ routeId: route._id }).sort({ sequenceOrder: 1 });
        return { ...route.toObject(), stops };
      })
    );
    res.json({
      success: true,
      data: routesWithStops,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to fetch routes',
    });
  }
};

export const createRoute = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { name, isActive } = req.body;

    if (!name) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Route name is required',
      });
      return;
    }

    const route = new Route({
      name,
      providerId,
      isActive: isActive !== undefined ? isActive : true,
    });

    await route.save();
    res.status(201).json({
      success: true,
      data: route,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to create route',
    });
  }
};

export const updateRoute = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { id } = req.params;
    const updates = req.body;

    const route = await Route.findOneAndUpdate(
      { _id: id, providerId },
      updates,
      { new: true }
    );

    if (!route) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Route not found',
      });
      return;
    }

    res.json({
      success: true,
      data: route,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to update route',
    });
  }
};

export const addStop = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { routeId } = req.params;
    const { name, latitude, longitude, sequenceOrder } = req.body;

    // Verify route belongs to provider
    const route = await Route.findOne({ _id: routeId, providerId });
    if (!route) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Route not found',
      });
      return;
    }

    if (!name || latitude === undefined || longitude === undefined) {
      res.status(400).json({
        success: false,
        message: 'ERROR: All fields are required',
      });
      return;
    }

    const stop = new Stop({
      routeId,
      name,
      latitude,
      longitude,
      sequenceOrder: sequenceOrder || (await Stop.countDocuments({ routeId })) + 1,
    });

    await stop.save();
    res.status(201).json({
      success: true,
      data: stop,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to add stop',
    });
  }
};

export const updateStop = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { routeId, stopId } = req.params;
    const updates = req.body;

    // Verify route belongs to provider
    const route = await Route.findOne({ _id: routeId, providerId });
    if (!route) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Route not found',
      });
      return;
    }

    const stop = await Stop.findOneAndUpdate(
      { _id: stopId, routeId },
      updates,
      { new: true }
    );

    if (!stop) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Stop not found',
      });
      return;
    }

    res.json({
      success: true,
      data: stop,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to update stop',
    });
  }
};

