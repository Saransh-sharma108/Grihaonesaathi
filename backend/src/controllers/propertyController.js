import PropertyService from '../services/propertyService.js';
import PropertyImageService from '../services/propertyImageService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { recordAuditLog } from '../middleware/auditLogger.js';

export class PropertyController {
  static search(req, res, next) {
    try {
      const result = PropertyService.search(req.query, req.user);
      return successResponse(res, result.properties, 200, result.pagination);
    } catch (err) {
      next(err);
    }
  }

  static findNearby(req, res, next) {
    try {
      const { lat, lng, radiusKm } = req.query;
      if (!lat || !lng) {
        return errorResponse(res, 'Coordinates lat and lng are required for nearby search.', 'INVALID_COORDINATES', 400);
      }
      const properties = PropertyService.findNearby(lat, lng, parseFloat(radiusKm || '25'), req.user);
      return successResponse(res, properties);
    } catch (err) {
      next(err);
    }
  }

  static getById(req, res, next) {
    try {
      const property = PropertyService.getById(req.params.id, req.user);
      if (!property) {
        return errorResponse(res, 'Property not found.', 'NOT_FOUND', 404);
      }
      return successResponse(res, property);
    } catch (err) {
      next(err);
    }
  }

  static async create(req, res, next) {
    let uploadedImageUrls = [];
    try {
      if (req.files?.length) {
        uploadedImageUrls = await PropertyImageService.storeMany(req.files);
      }

      let property;
      try {
        property = PropertyService.create(req.user.id, {
          ...req.validatedBody,
          images: uploadedImageUrls.length ? uploadedImageUrls : req.validatedBody.images,
        });
      } catch (error) {
        await PropertyImageService.removeMany(uploadedImageUrls);
        throw error;
      }

      recordAuditLog(req.user, 'PROPERTY_CREATE', 'PROPERTY', property.id, { title: property.title }, req);
      return successResponse(res, property, 201);
    } catch (err) {
      next(err);
    }
  }

  static updateStatus(req, res, next) {
    try {
      const result = PropertyService.updateStatus(req.user.id, req.params.id, req.validatedBody.status);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static getLandlordProperties(req, res, next) {
    try {
      const properties = PropertyService.getLandlordProperties(req.user.id);
      return successResponse(res, properties);
    } catch (err) {
      next(err);
    }
  }

  static toggleSave(req, res, next) {
    try {
      const result = PropertyService.toggleSave(req.user.id, req.params.id);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static getSavedProperties(req, res, next) {
    try {
      const properties = PropertyService.getSavedProperties(req.user.id);
      return successResponse(res, properties);
    } catch (err) {
      next(err);
    }
  }

  static getInventorySummary(req, res, next) {
    try {
      const summary = PropertyService.getInventorySummary();
      return successResponse(res, summary);
    } catch (err) {
      next(err);
    }
  }
}

export default PropertyController;

