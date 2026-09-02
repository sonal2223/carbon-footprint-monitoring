package com.carbontrack.service;

import com.carbontrack.entity.User;
import com.carbontrack.exception.BadRequestException;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.dto.GoalRequest;
import com.carbontrack.dto.GoalResponse;
import com.carbontrack.entity.Alert;
import com.carbontrack.entity.AlertStatus;
import com.carbontrack.entity.AlertType;
import com.carbontrack.entity.Goal;
import com.carbontrack.entity.GoalStatus;
import com.carbontrack.repository.AlertRepository;
import com.carbontrack.repository.GoalRepository;
import com.carbontrack.repository.ActivityLogRepository;
import com.carbontrack.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class GoalService {
    private final GoalRepository goalRepository; private final ActivityLogRepository activityRepository; private final UserRepository userRepository; private final AlertRepository alertRepository;
    public GoalService(GoalRepository goalRepository, ActivityLogRepository activityRepository, UserRepository userRepository, AlertRepository alertRepository){this.goalRepository=goalRepository;this.activityRepository=activityRepository;this.userRepository=userRepository;this.alertRepository=alertRepository;}

    @Transactional
    public GoalResponse create(Long userId, GoalRequest req){
        validatePeriod(req.month(),req.year());
        if(goalRepository.findByUser_IdAndMonthAndYear(userId,req.month(),req.year()).isPresent()) throw new BadRequestException("A goal already exists for this month.");
        User user=userRepository.findById(userId).orElseThrow(()->new ResourceNotFoundException("User not found."));
        Goal g=new Goal();g.setUser(user);g.setTargetEmission(req.targetEmission());g.setMonth(req.month());g.setYear(req.year());g.setStatus(GoalStatus.ACTIVE);return refresh(g);
    }
    @Transactional public List<GoalResponse> getAll(Long userId){return goalRepository.findByUser_IdOrderByYearDescMonthDesc(userId).stream().map(this::snapshot).toList();}
    @Transactional public GoalResponse get(Long userId,Long id){return snapshot(goalRepository.findByIdAndUser_Id(id,userId).orElseThrow(()->new ResourceNotFoundException("Goal not found.")));}
    @Transactional public GoalResponse current(Long userId){YearMonth ym=YearMonth.now(); return goalRepository.findByUser_IdAndMonthAndYear(userId,ym.getMonthValue(),ym.getYear()).map(this::refresh).orElse(null);}
    @Transactional public GoalResponse update(Long userId,Long id,GoalRequest req){validatePeriod(req.month(),req.year());Goal g=goalRepository.findByIdAndUser_Id(id,userId).orElseThrow(()->new ResourceNotFoundException("Goal not found.")); if(!g.getMonth().equals(req.month())||!g.getYear().equals(req.year())){if(goalRepository.findByUser_IdAndMonthAndYear(userId,req.month(),req.year()).filter(x->!x.getId().equals(id)).isPresent()) throw new BadRequestException("A goal already exists for this month.");} g.setTargetEmission(req.targetEmission());g.setMonth(req.month());g.setYear(req.year());return refresh(g);}
    @Transactional public void delete(Long userId,Long id){Goal g=goalRepository.findByIdAndUser_Id(id,userId).orElseThrow(()->new ResourceNotFoundException("Goal not found."));goalRepository.delete(g);}
    @Transactional public GoalResponse progress(Long userId){return current(userId);}

    private GoalResponse refresh(Goal g){YearMonth ym=YearMonth.of(g.getYear(),g.getMonth());BigDecimal current=activityRepository.sumEmissionByUserBetween(g.getUser().getId(),ym.atDay(1),ym.atEndOfMonth());g.setCurrentEmission(current);if(current.compareTo(g.getTargetEmission())<=0){g.setStatus(GoalStatus.ACHIEVED);if(g.getAchievedAt()==null)g.setAchievedAt(java.time.LocalDateTime.now());}else if(ym.isBefore(YearMonth.now()))g.setStatus(GoalStatus.FAILED);else g.setStatus(GoalStatus.ACTIVE);Goal saved=goalRepository.save(g);if(saved.getStatus()==GoalStatus.ACHIEVED){String key="GOAL:"+saved.getId()+":ACHIEVED";if(!alertRepository.existsByUser_IdAndSourceKeyAndMonthAndYear(g.getUser().getId(),key,saved.getMonth(),saved.getYear())){Alert a=new Alert();a.setUser(g.getUser());a.setType(AlertType.GOAL_ACHIEVED);a.setStatus(AlertStatus.UNREAD);a.setTitle("Carbon goal achieved");a.setMessage("Congratulations! You achieved your carbon-emission target for this month.");a.setSourceKey(key);a.setMonth(saved.getMonth());a.setYear(saved.getYear());alertRepository.save(a);}}else if(ym.equals(YearMonth.now()) && current.compareTo(saved.getTargetEmission().multiply(new BigDecimal("0.80")))>=0){String key="GOAL:"+saved.getId()+":RISK";if(!alertRepository.existsByUser_IdAndSourceKeyAndMonthAndYear(g.getUser().getId(),key,saved.getMonth(),saved.getYear())){Alert a=new Alert();a.setUser(g.getUser());a.setType(AlertType.GOAL_AT_RISK);a.setStatus(AlertStatus.UNREAD);a.setTitle("Your carbon goal needs attention");a.setMessage("You have used at least 80% of your monthly carbon target. Consider reducing high-emission activities for the rest of the month.");a.setSourceKey(key);a.setMonth(saved.getMonth());a.setYear(saved.getYear());alertRepository.save(a);}}return GoalResponse.from(saved);}
    private GoalResponse snapshot(Goal g){return refresh(g);}
    private void validatePeriod(Integer month,Integer year){if(month==null||month<1||month>12||year==null||year<2000)throw new BadRequestException("Invalid goal month or year.");YearMonth requested=YearMonth.of(year,month);if(requested.isBefore(YearMonth.now()))throw new BadRequestException("Past months cannot accept new goals.");}
}
