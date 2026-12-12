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
 * 1. create a readme with instructions
 * 2. would it be worth making this live on aws? Not sure what the cost would be or if there are free options
 *    for small usage.
 * 3. the alignment of card types and the cards in them could still be better in the single deck screen
 */