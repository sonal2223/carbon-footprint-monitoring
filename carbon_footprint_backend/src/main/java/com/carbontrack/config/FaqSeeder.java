package com.carbontrack.config;

import com.carbontrack.entity.Faq;
import com.carbontrack.entity.FaqCategory;
import com.carbontrack.entity.FaqUserType;
import com.carbontrack.repository.FaqRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class FaqSeeder implements CommandLineRunner {
    private final FaqRepository repo;

    public FaqSeeder(FaqRepository repo) {
        this.repo = repo;
    }

    @Override
    public void run(String... args) {
        List<FaqSeed> seeds = List.of(
                new FaqSeed("How do I register?", "Open the Register page, complete the required details, upload your government ID, and submit the registration request.", FaqCategory.REGISTRATION, FaqUserType.PUBLIC, 1),
                new FaqSeed("What information is required during registration?", "CarbonTrack asks for your personal details, address details, government ID information and document before your registration can be submitted.", FaqCategory.REGISTRATION, FaqUserType.PUBLIC, 2),
                new FaqSeed("Why is my registration pending?", "Registrations are reviewed by an administrator. You can log in after your registration has been approved.", FaqCategory.REGISTRATION, FaqUserType.PUBLIC, 3),
                new FaqSeed("How do I login?", "Use the email or username and password provided for your approved CarbonTrack account.", FaqCategory.LOGIN, FaqUserType.PUBLIC, 4),
                new FaqSeed("I forgot my password. What should I do?", "Use the password reset flow available from the CarbonTrack login screen.", FaqCategory.LOGIN, FaqUserType.PUBLIC, 5),
                new FaqSeed("What is CarbonTrack?", "CarbonTrack helps you record everyday activities, calculate their carbon emissions, and understand where your footprint comes from.", FaqCategory.APPLICATION, FaqUserType.PUBLIC, 6),
                new FaqSeed("What is carbon emission?", "Carbon emissions are greenhouse-gas emissions associated with activities such as transport, energy use, food and consumption.", FaqCategory.APPLICATION, FaqUserType.PUBLIC, 7),
                new FaqSeed("How do I add an activity?", "Open Log Activity, select the category and activity type, enter the quantity and date, review the calculated emission, and save it.", FaqCategory.ACTIVITY, FaqUserType.USER, 1),
                new FaqSeed("How is my emission calculated?", "CarbonTrack uses the active emission factor configured for the selected activity and the quantity you record. The existing activity calculation remains the source of truth.", FaqCategory.EMISSION, FaqUserType.USER, 2),
                new FaqSeed("Where can I see activity history?", "Open Activity History from the user workspace to review your recorded activities.", FaqCategory.ACTIVITY, FaqUserType.USER, 3),
                new FaqSeed("What are categories and activity types?", "Categories group related activities, while activity types identify the specific activity you record and its measurement unit.", FaqCategory.CATEGORY, FaqUserType.USER, 4),
                new FaqSeed("How is my carbon footprint calculated?", "Your footprint is calculated from the emissions stored for your activity records and summarized by the CarbonTrack dashboard.", FaqCategory.EMISSION, FaqUserType.USER, 5),
                new FaqSeed("What are recommendations and alerts?", "Recommendations highlight practical ways to reduce emissions. Alerts notify you when configured limits or carbon goals require attention.", FaqCategory.DASHBOARD, FaqUserType.USER, 6),
                new FaqSeed("How do I set a carbon goal?", "Open Goals in your user workspace, choose the target month and year, and enter a positive monthly emission target.", FaqCategory.GOALS, FaqUserType.USER, 7),
                new FaqSeed("How is goal progress calculated?", "Progress is based on your current month's recorded emissions compared with the target. Reaching or staying below the target marks the goal achieved.", FaqCategory.GOALS, FaqUserType.USER, 8),
                new FaqSeed("Where can I find sustainability articles?", "Open Articles from the user workspace to browse published sustainability content.", FaqCategory.ARTICLES, FaqUserType.USER, 9),
                new FaqSeed("What is my highest-emission activity?", "Use the assistant's dynamic highest-emission question. CarbonTrack calculates the answer from your current month's activity data.", FaqCategory.EMISSION, FaqUserType.USER, 10),

                new FaqSeed("How do I approve a user?", "Open User Management, review the pending registration and use the Approve action after validating the submitted details and document.", FaqCategory.APPLICATION, FaqUserType.ADMIN, 1),
                new FaqSeed("How do I manage articles?", "Open Articles from the admin console to create, edit, publish, archive or delete sustainability articles.", FaqCategory.ARTICLES, FaqUserType.ADMIN, 2),
                new FaqSeed("Where can I manage emission factors?", "Open Emission Factors to maintain the active factors used by CarbonTrack when calculating activity emissions.", FaqCategory.EMISSION, FaqUserType.ADMIN, 3),
                new FaqSeed("Where can I set emission limits?", "Open Emission Limits to configure monthly limits used by CarbonTrack alerts and dashboard monitoring.", FaqCategory.DASHBOARD, FaqUserType.ADMIN, 4),
                new FaqSeed("How do I manage categories and activity types?", "Use Activity Categories and Activity Types in the Master Data section to maintain the selectable activity structure used by members.", FaqCategory.CATEGORY, FaqUserType.ADMIN, 5),
                new FaqSeed("How can I review the admin dashboard?", "The admin dashboard provides an overview of users, registrations and system-level sustainability data available to the administrator.", FaqCategory.DASHBOARD, FaqUserType.ADMIN, 6),
                new FaqSeed("How do I manage system settings?", "Open Settings from the admin console to review available dashboard and notification behaviour configured for the administration workspace.", FaqCategory.GENERAL, FaqUserType.ADMIN, 7)
        );

        for (FaqSeed seed : seeds) {
            Faq faq = repo.findByQuestionIgnoreCase(seed.question()).orElseGet(Faq::new);
            faq.setQuestion(seed.question());
            faq.setAnswer(seed.answer());
            faq.setCategory(seed.category());
            faq.setUserType(seed.userType());
            faq.setActive(true);
            faq.setDisplayOrder(seed.order());
            repo.save(faq);
        }
    }

    private record FaqSeed(String question, String answer, FaqCategory category, FaqUserType userType, int order) {}
}
