package com.carbontrack.dto;
import java.math.BigDecimal;
import java.util.List;
public record RecommendationResponse(List<TopEmission> topEmissions,List<Recommendation> recommendations,List<LimitAlert> limitAlerts){
 public record TopEmission(Long activityTypeId,String activityName,String categoryName,BigDecimal emission){}
 public record Recommendation(String categoryName,String title,String message){ }
 public record LimitAlert(String categoryName,String activityName,BigDecimal currentEmission,BigDecimal monthlyLimit,String message){}
}
