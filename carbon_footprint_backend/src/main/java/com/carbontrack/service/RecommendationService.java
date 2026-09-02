package com.carbontrack.service;

import com.carbontrack.entity.User;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.dto.RecommendationResponse;
import com.carbontrack.entity.Alert;
import com.carbontrack.entity.AlertStatus;
import com.carbontrack.entity.AlertType;
import com.carbontrack.entity.EmissionLimit;
import com.carbontrack.repository.AlertRepository;
import com.carbontrack.repository.EmissionLimitRepository;
import com.carbontrack.repository.ActivityLogRepository;
import com.carbontrack.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;

@Service
public class RecommendationService {
    private final ActivityLogRepository activityRepository;
    private final EmissionLimitRepository limitRepository;
    private final AlertRepository alertRepository;
    private final UserRepository userRepository;

    public RecommendationService(ActivityLogRepository activityRepository, EmissionLimitRepository limitRepository, AlertRepository alertRepository, UserRepository userRepository) {
        this.activityRepository = activityRepository; this.limitRepository = limitRepository; this.alertRepository = alertRepository; this.userRepository = userRepository;
    }

    @Transactional
    public RecommendationResponse analyze(Long userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found."));
        YearMonth ym = YearMonth.now(); LocalDate from=ym.atDay(1), to=ym.atEndOfMonth();
        List<Object[]> rows=activityRepository.topEmissionActivities(userId,from,to);
        List<RecommendationResponse.TopEmission> top=rows.stream().limit(5).map(r -> new RecommendationResponse.TopEmission((Long)r[0],(String)r[1],(String)r[3],nvl((BigDecimal)r[4]))).toList();
        List<EmissionLimit> limits=limitRepository.findByActiveTrueOrderByIdAsc();
        List<Object[]> activityRows=activityRepository.sumEmissionByActivityBetween(userId,from,to);
        List<RecommendationResponse.LimitAlert> breached=new ArrayList<>();
        Map<Long,BigDecimal> categoryTotals=new HashMap<>();
        for(Object[] r: activityRows){ Long categoryId=(Long)r[2]; categoryTotals.merge(categoryId,nvl((BigDecimal)r[4]),BigDecimal::add); }
        for(EmissionLimit limit: limits){
            BigDecimal current=BigDecimal.ZERO; String categoryName=limit.getCategory()==null?null:limit.getCategory().getCategoryName(); String activityName=null;
            if(limit.getActivityType()!=null){
                for(Object[] r: activityRows) if(((Long)r[0]).equals(limit.getActivityType().getActivityTypeId())) { current=nvl((BigDecimal)r[4]); activityName=(String)r[1]; categoryName=(String)r[3]; break; }
            } else if(limit.getCategory()!=null) current=categoryTotals.getOrDefault(limit.getCategory().getCategoryId(),BigDecimal.ZERO);
            if(current.compareTo(limit.getMonthlyLimit())>0){
                String key="LIMIT:"+(limit.getActivityType()!=null?"A"+limit.getActivityType().getActivityTypeId():"C"+limit.getCategory().getCategoryId());
                if(!alertRepository.existsByUser_IdAndSourceKeyAndMonthAndYear(userId,key,ym.getMonthValue(),ym.getYear())){
                    Alert a=new Alert(); a.setUser(user); a.setType(AlertType.MONTHLY_LIMIT_EXCEEDED); a.setStatus(AlertStatus.UNREAD); a.setTitle((activityName!=null?activityName:categoryName)+" emissions are high");
                    a.setMessage("Your "+(activityName!=null?activityName.toLowerCase():categoryName.toLowerCase())+" emissions are high. Please consider more sustainable alternatives."); a.setSourceKey(key); a.setMonth(ym.getMonthValue()); a.setYear(ym.getYear()); alertRepository.save(a);
                }
                breached.add(new RecommendationResponse.LimitAlert(categoryName,activityName,current,limit.getMonthlyLimit(),"Your "+(activityName!=null?activityName.toLowerCase():categoryName.toLowerCase())+" emissions are high. Please consider more sustainable alternatives."));
            }
        }
        List<RecommendationResponse.Recommendation> recommendations=new ArrayList<>();
        for(RecommendationResponse.TopEmission t: top){ String c=t.categoryName()==null?"":t.categoryName().toLowerCase();
            if(c.contains("transport")||c.contains("travel")) recommendations.add(new RecommendationResponse.Recommendation(t.categoryName(),"Reduce transport emissions","Consider public transport, carpooling, cycling, walking, or lower-emission travel options."));
            else if(c.contains("electric")||c.contains("energy")) recommendations.add(new RecommendationResponse.Recommendation(t.categoryName(),"Use electricity efficiently","Switch off unused appliances, improve efficiency, and reduce unnecessary electricity consumption."));
            else if(c.contains("waste")) recommendations.add(new RecommendationResponse.Recommendation(t.categoryName(),"Improve waste management","Reuse items where possible and improve waste segregation and recycling."));
            else if(c.contains("food")||c.contains("cooking")||c.contains("gas")) recommendations.add(new RecommendationResponse.Recommendation(t.categoryName(),"Reduce resource use","Plan consumption carefully and choose efficient, lower-impact alternatives where possible."));
            else recommendations.add(new RecommendationResponse.Recommendation(t.categoryName(),"Lower this emission source","Look for practical ways to reduce the activity that contributes most to your footprint."));
        }
        return new RecommendationResponse(top,recommendations.stream().limit(5).toList(),breached);
    }
    private BigDecimal nvl(BigDecimal v){return v==null?BigDecimal.ZERO:v;}
}
