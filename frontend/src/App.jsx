import { Routes, Route } from "react-router-dom";
import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/Dashboard";
import CategoryList from "./pages/categories/CategoryList";
import AddCategory from "./pages/categories/AddCategory";
import EditCategory from "./pages/categories/EditCategory";
import DosageList from "./pages/dosage/DosageList";
import AddDosage from "./pages/dosage/AddDosage";
import EditDosage from "./pages/dosage/EditDosage";
import ProductList from "./pages/products/ProductList";
import ViewProduct from "./pages/products/ViewProduct";
import AddProduct from "./pages/products/AddProduct";
import EditProduct from "./pages/products/EditProduct";
import HomeList from  "./pages/home/HomeList";
import HomeForm from  "./pages/home/HomeForm";
// import List from  "./pages/aboutUs/AboutUs";
import Career from "./pages/career/career";
import AddJob from "./pages/career/Addjob";
import EditJob from "./pages/career/EditJob";
import ViewJob from "./pages/career/ViewJob";
import BusinessUnits from "./pages/career/BusinessUnits";
import BusinessUnitForm from "./pages/career/BusinessUnitForm";
import CareerApplications from "./pages/career/CareerApplications";
import ViewCareerApplication from "./pages/career/ViewCareerApplication";
// import List from  "./pages/aboutUs/AboutUs";
import AboutUs from "./pages/aboutUs/AboutUs";
import AboutUsHome from "./pages/aboutUs/AboutUsHome";
import Manufacturing from "./pages/aboutUs/Manufacturing";
import Researchdev from "./pages/aboutUs/ResearchDev";
import BlogList from "./pages/blog/BlogList";
import BlogAdd from "./pages/blog/AddBlog";
import AddBlog from "./pages/blog/AddBlog";
import EditBlog from "./pages/blog/EditBlog"; //19/12 for 21/12
import BlogView from "./pages/blog/BlogView";


// sidebar menu on click open page wich added here
function App() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/categories" element={<CategoryList />} /> {/* step3 CategoryList.jsx file is calling   */}
        <Route path="/categories/add" element={<AddCategory />} />
        <Route path="/categories/edit/:id" element={<EditCategory />} />
        {/* dosage form */}
        <Route path="/dosage-forms" element={<DosageList />} />
        <Route path="/dosage-forms/add" element={<AddDosage />} />
        <Route path="/dosage-forms/edit/:id" element={<EditDosage />} />
        {/* product pages */}
        <Route path="/products" element={<ProductList />} />
        <Route path="/products/view/:id" element={<ViewProduct />} />
        <Route path="/products/add" element={<AddProduct />} />
        <Route path="/products/edit/:id" element={<EditProduct />} />

        {/* home pages */}
        <Route path="/home" element={<HomeList />} />
        <Route path="/home/add" element={<HomeForm />} />
        <Route path="/home/edit/:id" element={<HomeForm />} />

        {/* about-us */}
        {/* <Route path="/aboutus" element={<List />} /> */}
        <Route path="/aboutus" element={<AboutUsHome />} />
        <Route path="/aboutus/company" element={<AboutUs />} />
        <Route path="/aboutus/manufacturing" element={<Manufacturing />} />
        <Route path="/aboutus/research" element={<Researchdev />} />
        
        {/* career */}
        <Route path="/career" element={<Career />} />
        <Route path="/career/add" element={<AddJob />} />
        <Route path="/career/view/:id" element={<ViewJob />} />
        <Route path="/career/edit/:id" element={<EditJob />} />
        <Route path="/business-units" element={<BusinessUnits />} />
        <Route path="/business-units/add" element={<BusinessUnitForm />} />
        <Route path="/business-units/edit/:id" element={<BusinessUnitForm />} />
        <Route path="/career-applications" element={<CareerApplications />} />
        <Route path="/career-applications/view/:id" element={<ViewCareerApplication />} />

        {/* blog */}
        <Route path="/blog" element={<BlogList />} />
        <Route path="/blog/add" element={<AddBlog />} />
        <Route path="/blog/edit/:id" element={<EditBlog />} />
        <Route path="/blog/view/:id" element={<BlogView />} />

        <Route
          path="*"
          element={<p className="text-gray-500">Page coming soon</p>}
        />
      </Route>
    </Routes>
  );  
}

export default App;