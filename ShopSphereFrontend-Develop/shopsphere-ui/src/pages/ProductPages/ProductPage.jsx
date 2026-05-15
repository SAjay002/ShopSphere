import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from 'react-hot-toast';
import {
  fetchCategoriesApi,
  fetchAllProductsApi,
  fetchProductsByCategoryApi,
  searchProductsApi
} from "../../services/productApi";
import { addToCartApi } from "../../services/cartApi";
import ProductSidebar from "../../components/ProductComponents/ProductsPage/ProductSidebar";
import ProductCard from "../../components/ProductComponents/ProductsPage/ProductCard";
import { useDispatch } from "react-redux";
import { clearSearch } from "../../features/ProductSlice/productSlice";
import ProductModal from "../../components/ProductComponents/ProductsPage/ProductsModal";
import { useError } from "../../hooks/useErrors";

import {
  ShoppingBag,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from "framer-motion";

const ProductPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const { serverError, setServerError, clearErrors, handleAxiosError } = useError();

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const { currentProducts, totalPages } = useMemo(() => {
    const lastIndex = currentPage * itemsPerPage;
    const firstIndex = lastIndex - itemsPerPage;
    return {
      currentProducts: products.slice(firstIndex, lastIndex),
      totalPages: Math.ceil(products.length / itemsPerPage)
    };
  }, [products, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [products.length, selectedCategory]);

  const handleAddToCart = async (product) => {
    const tid = toast.loading(`Securing your ${product.name}...`);
    try {
      const result = await addToCartApi([{ productId: product.productID, quantity: 1 }]);
      if (result.success) {
        toast.success("Added to collection!", { id: tid });
      } else {
        toast.error("Failed to add", { id: tid });
      }
    } catch (err) {
      toast.error("Connectivity issue", { id: tid });
      console.log("Add to cart failed", err);
    }
  };

  const handleOpenModal = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const searchTerm = queryParams.get('search');
    const loadInitialData = async () => {
      try {
        setLoading(true);
        if (searchTerm && searchTerm.trim() !== "") {
          setPriceRange({ min: '', max: '' });
          const result = await searchProductsApi(searchTerm);
          setProducts(result.data || []);
          setSelectedCategory('search');
          const catRes = await fetchCategoriesApi();
          setCategories(catRes.data || catRes || []);
        } else if (selectedCategory === 'all' || selectedCategory === 'search') {
          const [prodRes, catRes] = await Promise.all([
            fetchAllProductsApi(),
            fetchCategoriesApi()
          ]);
          setProducts(prodRes.data || prodRes || []);
          setCategories(catRes.data || catRes || []);
          setSelectedCategory('all');
          
          
        }
      } catch (err) {
        console.error("Initialization failed", err);
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, [location.search]);


  const handleResetFilters = async () => {
    try {
      clearErrors();
      setLoading(true);
      dispatch(clearSearch());
      navigate('/products');
      setSelectedCategory('all');
      setPriceRange({ min: '', max: '' });

      const result = await fetchAllProductsApi();
      setProducts(result.data || result || []);
    } catch (err) {
      console.error("Reset failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = async (categoryID) => {
    try {
      clearErrors();
      setLoading(true);
      dispatch(clearSearch());
      navigate('/products');
      setSelectedCategory(categoryID);
      setPriceRange({ min: '', max: '' });
      const result = categoryID === 'all' ? await fetchAllProductsApi() : await fetchProductsByCategoryApi(categoryID);
      setProducts(result.data || result || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handlePriceChange = (newRange) => {
    setPriceRange(newRange);
    if (serverError) clearErrors();
  };

  const handlePriceFilter = async (e) => {
    e.preventDefault();
    clearErrors();
    const min = Number.parseFloat(priceRange.min);
    const max = Number.parseFloat(priceRange.max);

    if (Number.isNaN(min) || Number.isNaN(max)) return setServerError("Specify price bounds");
    if (min < 0 || max < 0) return setServerError("Negative values invalid");
    if (min > max) return setServerError("Lower bound exceeds upper");

    try {
      setLoading(true);

      let baseData = [];

      // 1. Fetch the correct base catalog depending on where the user currently is
      if (selectedCategory === 'search') {
        const queryParams = new URLSearchParams(location.search);
        const searchTerm = queryParams.get('search');
        const res = await searchProductsApi(searchTerm);
        baseData = res.data || res || [];
      } else if (selectedCategory === 'all') {
        const res = await fetchAllProductsApi();
        baseData = res.data || res || [];
      } else {
        // Specific Category
        const res = await fetchProductsByCategoryApi(selectedCategory);
        baseData = res.data || res || [];
      }

      // 2. Filter that specific catalog by the price range locally
      const filteredData = baseData.filter(p => p.price >= min && p.price <= max);

      if (filteredData.length === 0) {
        setServerError("No items match this bracket.");
      }

      // 3. Update the UI
      setProducts(filteredData);
      setCurrentPage(1);

    } catch (err) {
      handleAxiosError(err);
    } finally {
      setLoading(false);
    }
  };
console.log(products);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const mainContent = document.getElementById('main-scroll-area');
    if (mainContent) mainContent.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#f1f3f6] min-h-[calc(100vh-64px)] md:h-[calc(100vh-64px)] flex flex-col md:overflow-hidden font-sans selection:bg-[#2874f0]/10">
      <div className="container mx-auto max-w-7xl flex flex-col md:flex-row w-full h-full p-4 gap-6">

        {/* --- TABLET/DESKTOP SIDEBAR --- */}
        <aside className="w-full md:w-64 lg:w-72 shrink-0 md:h-full md:overflow-y-auto no-scrollbar">
          <ProductSidebar
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
            priceRange={priceRange}
            onResetFilters={handleResetFilters}
            setPriceRange={handlePriceChange}
            onPriceFilter={handlePriceFilter}
            serverError={serverError}
          />
        </aside>

        <main
          id="main-scroll-area"
          className="flex-1 md:h-full md:overflow-y-auto pr-0 md:pr-2 no-scrollbar flex flex-col"
        >

          <div className="flex-1">
            {loading ? (
              <div className="flex flex-col justify-center items-center h-64 gap-3">
                <Loader2 className="size-10 animate-spin text-[#2874f0]" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Updating Catalog</span>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>

                  <div className="sticky top-0 z-20 bg-[#f1f3f6] pb-1 pt-1">
                    <div className="flex justify-between items-center bg-white/90 backdrop-blur-md p-4 rounded-xl border border-slate-200 shadow-sm">
                      <div className="flex items-center gap-3">
                        <ShoppingBag className="size-4 text-[#2874f0]" />
                        <span className="text-slate-900 font-bold text-sm uppercase tracking-tight">
                          {selectedCategory === 'search' ? "Search Results" : `${products.length} Items Found`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-10">
                    {currentProducts.map(p => (
                      <ProductCard key={p.productID} product={p} onCardClick={() => handleOpenModal(p)} onAddToCart={handleAddToCart} />
                    ))}
                  </div>

                  {/* Pagination Controls */}
                  {products.length > itemsPerPage && (
                    <div className="flex flex-wrap justify-center items-center gap-3 mt-8 pb-12">
                      <button
                        disabled={currentPage === 1}
                        onClick={() => handlePageChange(currentPage - 1)}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-black text-[10px] uppercase tracking-widest disabled:opacity-30 hover:bg-slate-50 transition-all text-slate-600"
                      >
                        Prev
                      </button>

                      {/* --- NUMBERED PAGINATION --- */}
                      <div className="flex items-center gap-2">
                        {[...Array(totalPages)].map((_, index) => {
                          const pageNumber = index + 1;
                          const isActive = currentPage === pageNumber;

                          return (
                            <button
                              key={pageNumber}
                              onClick={() => handlePageChange(pageNumber)}
                              className={`size-10 rounded-xl font-black text-xs transition-all border flex items-center justify-center ${isActive
                                ? "bg-slate-900 text-white border-slate-900 shadow-lg scale-110"
                                : "bg-white text-slate-400 border-slate-200 hover:border-slate-400 hover:text-slate-900"
                                }`}
                            >
                              {pageNumber}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        disabled={currentPage === totalPages}
                        onClick={() => handlePageChange(currentPage + 1)}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-black text-[10px] uppercase tracking-widest disabled:opacity-30 hover:bg-slate-50 transition-all text-slate-600"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </main>
      </div>
      {isModalOpen && <ProductModal product={selectedProduct} onClose={handleCloseModal} onAddToCart={handleAddToCart} />}
    </div>
  );
};

export default ProductPage;