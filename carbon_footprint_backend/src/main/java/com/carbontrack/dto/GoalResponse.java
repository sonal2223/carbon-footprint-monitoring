package com.carbontrack.dto;
import com.carbontrack.entity.Goal;
import java.math.BigDecimal;
public record GoalResponse(Long id, BigDecimal targetEmission, BigDecimal currentEmission, BigDecimal remainingEmission, BigDecimal progressPercent, Integer month, Integer year, String status, String createdAt, String achievedAt) {
    public static GoalResponse from(Goal g) {
        BigDecimal target=g.getTargetEmission(); BigDecimal current=g.getCurrentEmission()==null?BigDecimal.ZERO:g.getCurrentEmission();
        BigDecimal remaining=target.subtract(current).max(BigDecimal.ZERO);
        BigDecimal progress=target.signum()>0 ? target.subtract(current).max(BigDecimal.ZERO).compareTo(target)==0 ? BigDecimal.ZERO : current.divide(target,4,java.math.RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)) : BigDecimal.ZERO;
        if(progress.compareTo(BigDecimal.valueOf(100))>0) progress=BigDecimal.valueOf(100);
        return new GoalResponse(g.getId(),target,current,remaining,progress,g.getMonth(),g.getYear(),g.getStatus().name(),g.getCreatedAt()==null?null:g.getCreatedAt().toString(),g.getAchievedAt()==null?null:g.getAchievedAt().toString());
    }
}
