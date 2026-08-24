package uk.ac.rhul.group26.restaurant_menu_management.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.group26.restaurant_menu_management.model.Review;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
}