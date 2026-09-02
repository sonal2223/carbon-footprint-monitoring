package com.carbontrack.repository;
import com.carbontrack.entity.Faq;
import com.carbontrack.entity.FaqUserType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface FaqRepository extends JpaRepository<Faq, Long> {
    List<Faq> findByUserTypeAndActiveTrueOrderByDisplayOrderAscIdAsc(FaqUserType userType);
    Optional<Faq> findByQuestionIgnoreCase(String question);
}
