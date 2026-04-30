const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

// Ensure uploads dir exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Accepted file types
const ALLOWED_TYPES = {
  'application/pdf':                                                      '.pdf',
  'application/msword':                                                   '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.ms-powerpoint':                                        '.ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
  'application/vnd.ms-excel':                                             '.xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':   '.xlsx',
  'text/plain':                                                           '.txt',
  'application/zip':                                                      '.zip',
};

// Local disk storage
const localStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ALLOWED_TYPES[file.mimetype] || '';
    cb(null, `doc-${Date.now()}-${Math.round(Math.random()*1e9)}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new Error(`File type "${file.mimetype}" is not supported. Allowed: PDF, Word, PowerPoint, Excel, TXT, ZIP`), false);
  }
};

const upload = multer({
  storage: localStorage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter
});

// Cloudinary upload
const uploadToCloudinary = async (filePath, originalName) => {
  try {
    const cloudinary = require('cloudinary').v2;
    cloudinary.config({
      cloud_name:  process.env.CLOUDINARY_CLOUD_NAME,
      api_key:     process.env.CLOUDINARY_API_KEY,
      api_secret:  process.env.CLOUDINARY_API_SECRET
    });
    const ext = path.extname(originalName).toLowerCase();
    const isPdf = ext === '.pdf';
    const result = await cloudinary.uploader.upload(filePath, {
      folder: 'coict-repository/documents',
      resource_type: 'raw',
      use_filename: true,
      unique_filename: true,
      overwrite: false,
    });
    fs.unlink(filePath, () => {});
    return { url: result.secure_url, publicId: result.public_id, size: result.bytes };
  } catch (err) {
    throw new Error(`Cloudinary upload failed: ${err.message}`);
  }
};

const deleteFromCloudinary = async (publicId) => {
  try {
    const cloudinary = require('cloudinary').v2;
    cloudinary.config({
      cloud_name:  process.env.CLOUDINARY_CLOUD_NAME,
      api_key:     process.env.CLOUDINARY_API_KEY,
      api_secret:  process.env.CLOUDINARY_API_SECRET
    });
    await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' });
  } catch (err) {
    console.error('Cloudinary delete error:', err.message);
  }
};

module.exports = { upload, uploadToCloudinary, deleteFromCloudinary, ALLOWED_TYPES };
