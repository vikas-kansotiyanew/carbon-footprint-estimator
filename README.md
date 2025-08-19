# 🌱 Carbon Footprint Estimator - Full Stack Application

A complete TypeScript application that estimates the carbon footprint of dishes using AI. Built with React frontend and Node.js backend for Reewild's sustainability initiative.

## 🚀 Features

- **Interactive Web Interface**: Modern React frontend with search and vision tabs
- **Text-based Analysis**: Enter dish names to get AI-powered ingredient extraction and carbon calculations
- **Image Recognition**: Upload food photos for automatic dish identification and carbon analysis
- **Real-time Results**: Instant feedback with detailed ingredient breakdown
- **AI-powered Backend**: Uses Google Gemini AI for intelligent ingredient extraction and vision analysis
- **Type-safe Development**: Full TypeScript stack for robust development experience
- **Production-ready Architecture**: Dockerized setup with proper separation of concerns

## 🎯 Live Demo

Try the application at: [Your deployment URL here]

## 📁 Project Structure

```
carbon-footprint-estimator/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── SearchTab.tsx         # Text-based dish analysis
│   │   │   ├── VisionTab.tsx         # Image upload and analysis
│   │   │   ├── ResultsDisplay.tsx    # Carbon footprint results
│   │   │   └── FileUpload.tsx        # Drag & drop file upload
│   │   ├── services/
│   │   │   └── api.ts              # API client for backend communication
│   │   ├── types/
│   │   │   └── index.ts            # TypeScript type definitions
│   │   ├── App.tsx                 # Main application component
│   │   ├── index.tsx               # React entry point
│   │   └── index.css               # Global styles with Tailwind
│   ├── public/
│   │   └── index.html              # HTML template
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts              # Vite configuration
│   ├── tailwind.config.js          # Tailwind CSS config
│   ├── Dockerfile
│   └── nginx.conf                  # Production nginx config
├── backend/                  # Node.js backend API
│   ├── src/
│   │   ├── controllers/
│   │   │   └── estimateController.ts   # API request handlers
│   │   ├── services/
│   │   │   ├── geminiService.ts        # Google Gemini AI integration
│   │   │   └── carbonEstimateService.ts # Carbon calculation logic
│   │   ├── middleware/
│   │   │   └── errorHandler.ts         # Global error handling
│   │   ├── types/
│   │   │   └── index.ts               # Backend type definitions
│   │   ├── utils/
│   │   │   └── validation.ts          # Input validation utilities
│   │   └── app.ts                     # Express application setup
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
├── docker-compose.yml        # Multi-container setup
└── .env.example             # Environment variables template
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))

### Quick Start (Development)

1. **Clone the repository**
```bash
git clone <your-repository-url>
cd carbon-footprint-estimator
```

2. **Environment setup**
```bash
cp .env.example .env
# Edit .env and add your Google Gemini API key:
# GEMINI_API_KEY=your_actual_api_key_here
```

3. **Install and run backend**
```bash
cd backend
npm install
npm run dev
```

4. **Install and run frontend (in a new terminal)**
```bash
cd frontend
npm install
npm run dev
```

5. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000

### Docker Setup (Production-like)

1. **Using Docker Compose (Recommended)**
```bash
# Make sure you have .env file with GEMINI_API_KEY
docker-compose up --build
```

2. **Manual Docker Build**
```bash
# Build backend
cd backend
docker build -t carbon-estimator-backend .

# Build frontend
cd frontend
docker build -t carbon-estimator-frontend .

# Run containers
docker run -p 3000:3000 -e GEMINI_API_KEY=your_key carbon-estimator-backend
docker run -p 80:80 carbon-estimator-frontend
```

The application will be available at `http://localhost` (frontend) with API at `http://localhost:3000`

## 📡 API Endpoints

### Health Check
```http
GET /api/health
```

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

### Estimate from Dish Name
```http
POST /api/estimate
Content-Type: application/json

{
  "dish": "Chicken Biryani"
}
```

**Response:**
```json
{
  "dish": "Chicken Biryani",
  "estimated_carbon_kg": 4.2,
  "ingredients": [
    {
      "name": "Basmati Rice",
      "carbon_kg": 1.1
    },
    {
      "name": "Chicken Breast",
      "carbon_kg": 2.5
    },
    {
      "name": "Mixed Spices",
      "carbon_kg": 0.2
    },
    {
      "name": "Cooking Oil",
      "carbon_kg": 0.4
    }
  ]
}
```

### Estimate from Image
```http
POST /api/estimate/image
Content-Type: multipart/form-data

image: [FILE] (JPEG/PNG/WebP, max 5MB)
```

**Response:** Same format as text estimation

## 🎨 Frontend Features

### Search Tab
- Clean, intuitive interface for text-based dish analysis
- Real-time input validation
- Loading states with smooth animations
- Error handling with user-friendly messages

### Vision Tab  
- Drag & drop file upload interface
- Image preview before analysis
- Support for JPEG, PNG, and WebP formats
- File size validation (max 5MB)
- Progress indicators during AI analysis

### Results Display
- Visually appealing carbon footprint breakdown
- Individual ingredient contributions
- Color-coded impact levels
- Responsive design for all devices

## 🧪 Example Usage

### Using the Web Interface

1. **Text Analysis:**
   - Navigate to the "🔍 Search" tab
   - Enter a dish name like "Margherita Pizza" 
   - Click "Estimate Carbon Footprint"
   - View the detailed breakdown

2. **Image Analysis:**
   - Navigate to the "📸 Vision" tab  
   - Drag and drop a food image or click to browse
   - Wait for AI analysis
   - Review the identified dish and carbon estimates

### Using the API Directly

**Text estimation with cURL:**
```bash
curl -X POST http://localhost:3000/api/estimate \
  -H "Content-Type: application/json" \
  -d '{"dish": "Chicken Tikka Masala"}'
```

**Image estimation with cURL:**
```bash
curl -X POST http://localhost:3000/api/estimate/image \
  -F "image=@/path/to/food-image.jpg"
```

**JavaScript/Fetch:**
```javascript
// Text estimation
const textResponse = await fetch('/api/estimate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ dish: 'Pad Thai' })
});

// Image estimation  
const formData = new FormData();
formData.append('image', imageFile);
const imageResponse = await fetch('/api/estimate/image', {
  method: 'POST',
  body: formData
});
```

## 🧠 Key Design Decisions

### Architecture Choices
- **Monorepo Structure**: Frontend and backend in single repository for easier development
- **TypeScript Throughout**: Strong typing across the entire stack prevents runtime errors
- **Component-based Frontend**: Reusable React components with clear separation of concerns
- **Service Layer Pattern**: Backend business logic separated from controllers for maintainability

### Technology Stack Rationale
- **React + Vite**: Fast development with hot module replacement and modern build tooling
- **Tailwind CSS**: Utility-first approach for consistent, maintainable styling
- **Google Gemini AI**: Advanced vision and text understanding capabilities
- **Express.js**: Lightweight, flexible backend framework with rich middleware ecosystem

### AI Integration Strategy
- **Structured Prompting**: Detailed prompts with realistic carbon footprint ranges for consistency
- **Error Resilience**: Fallback responses when AI services are temporarily unavailable
- **Response Validation**: Sanitization of AI responses to ensure realistic values
- **Single API Call**: Combined ingredient extraction and carbon estimation to reduce latency

### User Experience Focus
- **Progressive Enhancement**: Works without JavaScript for basic functionality
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Accessibility**: Proper ARIA labels, keyboard navigation, and screen reader support
- **Performance**: Lazy loading, code splitting, and optimized bundle sizes

## 🏗️ Production Considerations

### What I've Implemented for Production-Readiness

#### 1. **Containerization & Deployment**
- Docker containers for both frontend and backend
- Docker Compose for local multi-service development
- Nginx configuration for production frontend serving
- Environment-based configuration management

#### 2. **Error Handling & Validation**
- Comprehensive input validation on both frontend and backend
- Graceful error handling with user-friendly messages
- File upload security (type and size validation)
- API rate limiting considerations built into architecture

#### 3. **Performance Optimization**
- Frontend code splitting and lazy loading
- Vite's optimized build process
- Nginx gzip compression and caching headers
- Efficient image handling with size limits

#### 4. **Security Measures**
- Input sanitization and validation
- CORS configuration
- File upload restrictions
- Environment variable protection

### What I'd Add for Large-Scale Production

#### 1. **Data & Accuracy Improvements**
- **Real Carbon Database**: Integration with verified LCA databases (USDA, Agribalyse)
- **Regional Variations**: Account for transportation distances, local sourcing patterns
- **Seasonal Adjustments**: Dynamic carbon factors based on growing seasons
- **Portion Size Intelligence**: Computer vision for more accurate serving size estimation

#### 2. **Scalability & Performance**
- **Caching Strategy**: Redis for frequently requested dishes and API responses
- **CDN Integration**: CloudFlare or AWS CloudFront for global asset delivery
- **Database Layer**: PostgreSQL for user data, analytics, and cached estimates
- **Queue System**: Bull.js or AWS SQS for background image processing
- **Load Balancing**: Multiple backend instances with nginx load balancer

#### 3. **Monitoring & Observability**
- **Application Monitoring**: DataDog, New Relic, or Prometheus/Grafana
- **Error Tracking**: Sentry for frontend and backend error collection
- **Performance Monitoring**: Core Web Vitals tracking, API response times
- **Business Metrics**: Carbon estimation accuracy, user engagement analytics
- **Health Checks**: Kubernetes-style readiness and liveness probes

#### 4. **Security & Compliance**
- **Authentication**: JWT-based user authentication with refresh tokens
- **Authorization**: Role-based access control (RBAC)
- **API Security**: Rate limiting, API keys, request signing
- **Data Privacy**: GDPR/CCPA compliance, data encryption at rest
- **Security Headers**: HSTS, CSP, X-Frame-Options
- **Vulnerability Scanning**: Regular dependency updates and security audits

#### 5. **Development & Operations**
- **CI/CD Pipeline**: GitHub Actions or GitLab CI with automated testing
- **Infrastructure as Code**: Terraform or AWS CDK for reproducible deployments
- **Multi-environment**: Development, staging, and production environments
- **Feature Flags**: LaunchDarkly or similar for gradual feature rollouts
- **A/B Testing**: Experimentation framework for UI and algorithm improvements

#### 6. **Advanced AI Features**
- **Model Fine-tuning**: Custom models trained on food-specific datasets
- **Confidence Scoring**: AI confidence levels displayed to users
- **Active Learning**: User feedback loop to improve model accuracy
- **Multi-modal Analysis**: Combining image, text, and contextual data
- **Batch Processing**: Efficient handling of multiple image uploads

### Current Limitations

1. **Carbon Data Accuracy**: Uses AI-estimated values rather than verified scientific data
2. **Regional Variations**: Doesn't account for local sourcing, transportation distances
3. **Portion Size Estimation**: Basic assumptions without precise measurement capabilities
4. **No User Persistence**: No user accounts or estimation history
5. **Limited Analytics**: No tracking of accuracy or user satisfaction metrics
6. **Single AI Provider**: Dependent on Google Gemini availability

## 🔧 Development Scripts

### Backend
```bash
cd backend
npm run dev        # Start development server with hot reload
npm run build      # Build TypeScript to JavaScript  
npm start          # Start production server
npm test           # Run tests (when implemented)
```

### Frontend
```bash
cd frontend
npm run dev        # Start Vite development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

## 🐳 Docker Commands

```bash
# Development with hot reload
docker-compose up --build

# Production build
docker-compose -f docker-compose.prod.yml up --build

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Clean rebuild
docker-compose down --volumes
docker-compose up --build
```

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```bash
# Required
GEMINI_API_KEY=your_google_gemini_api_key_here

# Optional Backend Configuration
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

# Optional Frontend Configuration  
VITE_API_URL=http://localhost:3000/api
```

## 🚨 Edge Cases & Error Handling

The application gracefully handles various edge cases:

### Input Validation
- **Empty dish names**: Clear error messages with suggestions
- **Special characters**: Proper sanitization while preserving international cuisine names
- **Extremely long inputs**: Length validation with user-friendly limits
- **File uploads**: Type, size, and format validation

### AI Service Issues
- **API failures**: Fallback responses with retry mechanisms
- **Malformed responses**: JSON parsing with schema validation
- **Rate limiting**: Proper error messages and retry suggestions
- **Timeout handling**: Graceful degradation with partial results

### User Experience
- **Network issues**: Offline detection and retry prompts  
- **Loading states**: Progress indicators and estimated completion times
- **Mobile experience**: Touch-friendly interfaces and responsive design
- **Accessibility**: Screen reader support and keyboard navigation

## 🧪 Testing the Application

### Manual Testing Scenarios

**Text Analysis:**
```bash
# Valid dishes
"Chicken Biryani"
"Margherita Pizza"  
"Beef Stroganoff"
"Vegetable Stir Fry"

# Edge cases
"" (empty string)
"🥕🥬🍅" (emoji only)
"Extremely long dish name that exceeds normal limits"
"Unknown fictional dish name"
```

**Image Analysis:**
- High-quality food photos (recommended)
- Low-resolution images
- Multiple dishes in one image
- Non-food images (should gracefully fail)
- Various file formats (JPEG, PNG, WebP)

### API Testing with cURL

```bash
# Health check
curl http://localhost:3000/api/health

# Text estimation
curl -X POST http://localhost:3000/api/estimate \
  -H "Content-Type: application/json" \
  -d '{"dish": "Fish and Chips"}'

# Image estimation  
curl -X POST http://localhost:3000/api/estimate/image \
  -F "image=@test-food-image.jpg"
```

## 📈 Future Enhancements

### Short-term Improvements (1-3 months)
- **User Accounts**: Save estimation history and preferences
- **Comparison Tool**: Side-by-side carbon footprint comparisons
- **Export Features**: PDF reports and data export capabilities
- **Mobile App**: React Native version for iOS and Android

### Medium-term Features (3-6 months)
- **Recipe Integration**: Parse actual recipes for precise ingredient quantities
- **Sustainability Scores**: Water usage, land use, and biodiversity impact
- **Social Features**: Share estimates and sustainable alternatives
- **Restaurant Integration**: API for restaurant menu carbon labeling

### Long-term Vision (6+ months)
- **Supply Chain Data**: Real-time carbon factors from suppliers
- **Machine Learning**: Custom models trained on food-specific datasets
- **Global Expansion**: Multi-language support and regional carbon factors
- **Enterprise Features**: White-label solutions for restaurants and retailers

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes**: Follow the existing code style
4. **Test thoroughly**: Ensure both frontend and backend work correctly
5. **Commit changes**: Use conventional commit messages
6. **Push to branch**: `git push origin feature/amazing-feature`
7. **Open a Pull Request**: Describe your changes and their impact

### Development Guidelines
- Follow TypeScript strict mode
- Use Prettier for code formatting
- Write meaningful commit messages
- Test edge cases thoroughly
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Contact & Support

For questions about the implementation, technical discussions, or potential improvements:

- **Email**: [Your email here]
- **GitHub Issues**: [Repository issues page]
- **Documentation**: [Link to additional docs]

## 🙏 Acknowledgments

- **Reewild Team**: For the inspiring challenge and mission
- **Google Gemini AI**: For powerful vision and text understanding capabilities  
- **Open Source Community**: For the excellent tools and libraries used
- **Carbon Database Contributors**: Future integration with verified carbon data sources

---

**Built with 🌱 for Reewild's mission to inspire conscious consumer choices through technology.**

*This project demonstrates how AI can make sustainability data more accessible and actionable for everyday consumers, contributing to a more environmentally conscious world.*