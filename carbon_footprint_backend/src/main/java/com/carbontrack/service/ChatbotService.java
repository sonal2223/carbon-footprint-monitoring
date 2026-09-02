package com.carbontrack.service;

import com.carbontrack.dto.ChatRequest;
import com.carbontrack.dto.ChatResponse;
import com.carbontrack.entity.Faq;
import com.carbontrack.entity.FaqUserType;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.repository.ActivityLogRepository;
import com.carbontrack.repository.FaqRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.Locale;

@Service
public class ChatbotService {
    private final FaqRepository faqRepo;
    private final ActivityLogRepository activityRepo;

    public ChatbotService(FaqRepository faqRepo, ActivityLogRepository activityRepo) {
        this.faqRepo = faqRepo;
        this.activityRepo = activityRepo;
    }

    public ChatResponse publicAnswer(ChatRequest req) {
        Faq faq = resolveFaq(req, FaqUserType.PUBLIC);
        return new ChatResponse(faq.getAnswer(), false);
    }

    public ChatResponse adminAnswer(ChatRequest req) {
        Faq faq = resolveFaq(req, FaqUserType.ADMIN);
        return new ChatResponse(faq.getAnswer(), false);
    }

    public ChatResponse userAnswer(Long userId, ChatRequest req) {
        if (userId == null) {
            throw new ResourceNotFoundException("Authenticated user not found.");
        }

        if (req != null && req.intent() != null && !req.intent().isBlank()) {
            String intent = req.intent().trim().toUpperCase(Locale.ROOT);
            if ("HIGHEST_EMISSION".equals(intent)) {
                YearMonth currentMonth = YearMonth.now();
                var rows = activityRepo.topEmissionActivities(
                        userId,
                        currentMonth.atDay(1),
                        currentMonth.atEndOfMonth()
                );

                if (rows.isEmpty()) {
                    return new ChatResponse(
                            "You have not logged any activities this month yet. Start by logging an activity and I can help you understand your footprint.",
                            true
                    );
                }

                Object[] row = rows.get(0);
                String activityName = row.length > 1 && row[1] != null
                        ? row[1].toString()
                        : "Unknown activity";
                BigDecimal emission = toBigDecimal(row.length > 4 ? row[4] : null);

                return new ChatResponse(
                        "Your highest-emission activity this month is " + activityName
                                + ", contributing "
                                + emission.setScale(2, RoundingMode.HALF_UP)
                                + " kg CO₂e.",
                        true
                );
            }
        }

        Faq faq = resolveFaq(req, FaqUserType.USER);
        return new ChatResponse(faq.getAnswer(), false);
    }

    private BigDecimal toBigDecimal(Object value) {
        if (value instanceof BigDecimal decimal) {
            return decimal;
        }
        if (value instanceof Number number) {
            return BigDecimal.valueOf(number.doubleValue());
        }
        if (value != null) {
            try {
                return new BigDecimal(value.toString());
            } catch (NumberFormatException ignored) {
                // Return zero for an unexpected aggregate representation.
            }
        }
        return BigDecimal.ZERO;
    }

    private Faq resolveFaq(ChatRequest req, FaqUserType accessType) {
        if (req == null) {
            throw new ResourceNotFoundException("Please choose one of the suggested questions.");
        }

        if (req.faqId() != null) {
            return faqRepo.findById(req.faqId())
                    .filter(f -> f.isActive() && f.getUserType() == accessType)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Question not found. Please choose another question."
                    ));
        }

        if (req.question() != null && !req.question().isBlank()) {
            return faqRepo.findByQuestionIgnoreCase(req.question().trim())
                    .filter(f -> f.isActive() && f.getUserType() == accessType)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "I don't have a predefined answer for that yet. Please choose one of the suggested questions."
                    ));
        }

        throw new ResourceNotFoundException("Please choose one of the suggested questions.");
    }
}
