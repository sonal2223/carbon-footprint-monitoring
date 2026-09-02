package com.carbontrack.service;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.dto.AlertResponse;
import com.carbontrack.entity.Alert;
import com.carbontrack.entity.AlertStatus;
import com.carbontrack.repository.AlertRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
@Service
public class AlertService {
 private final AlertRepository repo; public AlertService(AlertRepository repo){this.repo=repo;}
 @Transactional(readOnly=true) public List<AlertResponse> getMine(Long userId){return repo.findByUser_IdOrderByCreatedAtDesc(userId).stream().map(AlertResponse::from).toList();}
 @Transactional public AlertResponse read(Long userId,Long id){Alert a=mine(userId,id);a.setStatus(AlertStatus.READ);a.setReadAt(LocalDateTime.now());return AlertResponse.from(repo.save(a));}
 @Transactional public void readAll(Long userId){repo.findByUser_IdAndStatusOrderByCreatedAtDesc(userId,AlertStatus.UNREAD).forEach(a->{a.setStatus(AlertStatus.READ);a.setReadAt(LocalDateTime.now());});}
 @Transactional public AlertResponse dismiss(Long userId,Long id){Alert a=mine(userId,id);a.setStatus(AlertStatus.DISMISSED);a.setDismissedAt(LocalDateTime.now());return AlertResponse.from(repo.save(a));}
 private Alert mine(Long u,Long id){return repo.findByIdAndUser_Id(id,u).orElseThrow(()->new ResourceNotFoundException("Alert not found."));}
}
