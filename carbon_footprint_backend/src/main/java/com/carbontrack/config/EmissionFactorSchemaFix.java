package com.carbontrack.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Keeps legacy CarbonTrack databases compatible with the date-only emission
 * factor editor. Older installations may have created these columns as a
 * timestamp before the LocalDate model was introduced. Hibernate's update
 * mode does not reliably change that existing SQL type, so normalize it once
 * during application startup.
 */
@Component
public class EmissionFactorSchemaFix implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(EmissionFactorSchemaFix.class);

    private final JdbcTemplate jdbcTemplate;

    public EmissionFactorSchemaFix(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        normalizeDateColumn("effective_from");
        normalizeDateColumn("effective_to");
    }

    private void normalizeDateColumn(String column) {
        try {
            String dataType = jdbcTemplate.queryForObject(
                    "select data_type from information_schema.columns " +
                    "where table_schema = current_schema() and table_name = 'emission_factors' and column_name = ?",
                    String.class,
                    column
            );

            if (dataType == null || "date".equalsIgnoreCase(dataType)) return;

            jdbcTemplate.execute(
                    "alter table emission_factors alter column " + column +
                    " type date using (" + column + ")::date"
            );
            log.info("Normalized emission_factors.{} from {} to date", column, dataType);
        } catch (Exception ex) {
            // Do not prevent the whole application from starting because an
            // existing deployment may already have the correct schema or a
            // database user may not have ALTER permission.
            log.warn("Could not normalize emission_factors.{} to date: {}", column, ex.getMessage());
        }
    }
}
