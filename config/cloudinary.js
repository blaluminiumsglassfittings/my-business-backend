const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const cloudinaryStorageLib = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const makeStorage = (folder) => {
  // Naya version check (v4)
  if (cloudinaryStorageLib.CloudinaryStorage) {
    return new cloudinaryStorageLib.CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: folder,
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp']
      }
    });
  } 
  // Purana version check
  else {
    return cloudinaryStorageLib({
      cloudinary: cloudinary,
      folder: folder,
      allowedFormats: ['jpg', 'jpeg', 'png', 'webp']
    });
  }
};

module.exports = {
  cloudinary,
  uploadProduct:  multer({ storage: makeStorage('business/products') }),
  uploadGallery:  multer({ storage: makeStorage('business/gallery') }),
  uploadGeneral:  multer({ storage: makeStorage('business/general') }),
  uploadInquiry:  multer({ storage: makeStorage('business/inquiries') })
};