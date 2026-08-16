const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

const CategorySchema = new mongoose.Schema({
  title: String,
  description: String,
  icon: String,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const ServiceSchema = new mongoose.Schema({
  title: String,
  description: String,
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  basePrice: Number,
  estimatedDuration: Number,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const Category = mongoose.model('Category', CategorySchema);
const Service = mongoose.model('Service', ServiceSchema);

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Clear existing
    await Category.deleteMany();
    await Service.deleteMany();
    
    const cat = await Category.create({
      title: 'Plumbing',
      description: 'Expert plumbing services',
      icon: 'FiTool'
    });

    await Service.create({
      title: 'Pipe Repair',
      description: 'Fix leaking pipes',
      category: cat._id,
      basePrice: 50,
      estimatedDuration: 60
    });

    console.log('Data seeded successfully!');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedData();
