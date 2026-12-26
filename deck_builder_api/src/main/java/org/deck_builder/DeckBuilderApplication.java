package org.deck_builder;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;

@SpringBootApplication(exclude={SecurityAutoConfiguration.class})
public class DeckBuilderApplication {

    public static void main(String[] args) {
        SpringApplication.run(DeckBuilderApplication.class, args);
    }

}

/** Tasks to complete
 *
 *  As of the end of 2026, I am considering this complete. At this time, I do not have any ideas for more improvements or
 *  changes. In the future, I can revisit this and decide if it's something that I want to make live on an actual website,
 *  but as of now, I'm stopping active work on this project.
 *
 */