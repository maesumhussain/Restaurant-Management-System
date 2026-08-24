package uk.ac.rhul.group26.restaurant_menu_management.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uk.ac.rhul.group26.restaurant_menu_management.dto.ReviewDTO;
import uk.ac.rhul.group26.restaurant_menu_management.model.Review;
import uk.ac.rhul.group26.restaurant_menu_management.repository.ReviewRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReviewService {
    @Autowired
    private ReviewRepository reviewRepository;

    public List<ReviewDTO> getAllReviews() {
        return reviewRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public ReviewDTO saveReview(ReviewDTO reviewDTO) {
        Review review = new Review(
                reviewDTO.getFirstName(),
                reviewDTO.getLastName(),
                reviewDTO.getRating(),
                reviewDTO.getText()
        );
        Review savedReview = reviewRepository.save(review);
        return convertToDTO(savedReview);
    }

    public void deleteReview(Long id) {
        reviewRepository.deleteById(id);
    }

    private ReviewDTO convertToDTO(Review review) {
        ReviewDTO dto = new ReviewDTO();
        dto.setId(review.getId());
        dto.setFirstName(review.getFirstName());
        dto.setLastName(review.getLastName());
        dto.setRating(review.getRating());
        dto.setText(review.getText());
        dto.setDate(review.getDate());
        return dto;
    }
}