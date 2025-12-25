import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import path from 'path';
import { fileURLToPath } from 'url';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Wanderlust Travel API',
      version: '1.0.0',
      description: 'Travel Experience Marketplace API - Book tours, manage operators, and explore destinations',
      contact: {
        name: 'API Support',
        email: 'support@wanderlust.com'
      }
    },
    servers: [
      {
        url: process.env.BACKEND_URL || 'http://localhost:5000',
        description: 'API Server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            role: { type: 'string', enum: ['user', 'operator', 'admin'], example: 'user' },
            phone: { type: 'string', example: '+91 9876543210' },
            isApproved: { type: 'boolean', example: true },
            status: { type: 'string', enum: ['pending', 'approved', 'rejected'], example: 'approved' }
          }
        },
        Tour: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            title: { type: 'string', example: 'Mumbai Heritage Walk' },
            description: { type: 'string', example: 'Explore the rich history of Mumbai' },
            city: { type: 'string', example: 'Mumbai' },
            country: { type: 'string', example: 'India' },
            category: { type: 'string', example: 'cultural' },
            price: { type: 'number', example: 2999 },
            duration: { type: 'number', example: 4 },
            maxGroupSize: { type: 'integer', example: 15 },
            coverImage: { type: 'string', example: 'https://example.com/image.jpg' },
            images: { type: 'array', items: { type: 'string' } },
            highlights: { type: 'array', items: { type: 'string' } },
            rating: { type: 'number', example: 4.5 },
            featured: { type: 'boolean', example: true },
            availability: { type: 'boolean', example: true }
          }
        },
        Booking: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            tour: { type: 'string', example: '507f1f77bcf86cd799439011' },
            user: { type: 'string', example: '507f1f77bcf86cd799439011' },
            date: { type: 'string', format: 'date', example: '2024-01-15' },
            numberOfGuests: { type: 'integer', example: 2 },
            totalPrice: { type: 'number', example: 5998 },
            status: { type: 'string', enum: ['pending', 'confirmed', 'cancelled', 'completed', 'rejected'], example: 'pending' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error message' }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Operation successful' }
          }
        }
      }
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Tours', description: 'Tour management endpoints' },
      { name: 'Bookings', description: 'Booking management endpoints' },
      { name: 'Users', description: 'User management (Admin only)' },
      { name: 'Admin', description: 'Admin operations' },
      { name: 'Upload', description: 'File upload endpoints' },
      { name: 'Public', description: 'Public data endpoints' }
    ]
  },
  apis: [
    path.join(__dirname, '../routes/*.js'),
    path.join(__dirname, '../docs/*.yaml')
  ]
};

const swaggerSpec = swaggerJsdoc(options);

export const setupSwagger = (app) => {
  // Swagger UI
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Wanderlust API Docs'
  }));

  // JSON spec endpoint
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });
};

export default swaggerSpec;
