import { useState } from 'react';
import toast from 'react-hot-toast';
import { ratingService } from '../services/ratingApi';
import { useError } from './useErrors'; // Match your fileName image_11949e.png

export const useProductRating = (currentUserId, onSuccess) => {
  const { serverError, handleAxiosError, clearErrors } = useError();
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openRatingModal = (productId) => {
    setSelectedProductId(productId);
    setRating(0);   
    clearErrors();
    setShowRatingForm(true);
  };

  const handleRatingSubmit = async (comment) => {
    clearErrors();
    
    if (rating === 0) {
      toast.error("Rating cannot be zero. Please select a rating.");
      return;
    }

    setIsSubmitting(true);
    try {
      // POST to ShopSphere/Stores/rate-by-product
      await ratingService.submitReview({
        productId: selectedProductId,
        userId: currentUserId,
        rating: rating
      });

      toast.success("Store rating updated successfully!");
      setShowRatingForm(false);
      if (onSuccess) onSuccess(); 
    } catch (err) {
      handleAxiosError(err); 
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    showRatingForm,
    setShowRatingForm,
    rating,
    setRating,
    isSubmitting,
    serverError,
    openRatingModal,
    handleRatingSubmit
  };
};