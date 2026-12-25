import express from "express";
import path from "path";
import cors from "cors";
import pool from "./config/db.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import dosageRoutes from "./routes/dosageRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import  homeRoutes from "./routes/homeRoutes.js";
import { uploadDir, bannerDir  } from "./middleware/upload.js";
import { categoryUploadDir } from "./middleware/uploadCategory.js";
import { blogUploadDir } from "./middleware/uploadBlog.js";

import aboutUsRoutes from "./routes/aboutUsRoutes.js";
import careerJobRoutes from "./routes/careerJobRoutes.js";
import businessUnitRoutes from "./routes/businessUnitRoutes.js";
import careerApplicationRoutes from "./routes/careerApplicationRoutes.js";
import careerPageRoutes from "./routes/careerPageRoutes.js"
import blogRoutes from "./routes/blogRoutes.js"
import { resumeDir } from "./config/resumeDir.js";

const app = express();

app.use(cors({ origin: (process.env.CORS_ORIGIN || "").split(",") }));
app.use(express.json());
app.use("/resume", express.static(resumeDir));
app.use("/product-images", express.static(uploadDir));
app.use("/banner-images", express.static(bannerDir));
app.use("/category-images", express.static(categoryUploadDir));
app.use("/blog-images", express.static(blogUploadDir));


app.use("/api/categories", categoryRoutes); //controller path calling
app.use("/api/dosage-forms", dosageRoutes);
app.use("/api/products", productRoutes);

app.use("/api/home", homeRoutes);
app.use("/api/career-page", careerPageRoutes);

app.use("/api/about-us", aboutUsRoutes);
app.use("/api/career", careerJobRoutes);
app.use("/api/business-units", businessUnitRoutes);

app.use("/api/career-applications", careerApplicationRoutes);
app.use("/api/blog", blogRoutes);


export default app;