package com.carbontrack.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromAddress;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Sends generated username and temporary password after approval.
     */
    public void sendApprovalCredentials(
            String toEmail,
            String fullName,
            String username,
            String temporaryPassword) {

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom(fromAddress);
            message.setTo(toEmail);

            message.setSubject(
                    "CarbonTrack - Your registration has been approved"
            );

            message.setText(
                    "Hi " + fullName + ",\n\n" +

                            "Your CarbonTrack registration has been approved.\n\n" +

                            "Username: " + username + "\n" +
                            "Temporary Password: " + temporaryPassword + "\n\n" +

                            "Please log in using these credentials and reset " +
                            "your password on your first login.\n\n" +

                            "Regards,\n" +
                            "CarbonTrack Team"
            );

            mailSender.send(message);

            System.out.println(
                    "[EmailService] Approval email sent successfully to: "
                            + toEmail
            );

        } catch (Exception e) {

            System.out.println(
                    "[EmailService] Failed to send approval email to: "
                            + toEmail
            );

            System.out.println(
                    "[EmailService] Error: " + e.getMessage()
            );

            e.printStackTrace();

            // Local development fallback
            System.out.println(
                    "[EmailService] Username: " + username
            );

            System.out.println(
                    "[EmailService] Temporary Password: "
                            + temporaryPassword
            );
        }
    }
}