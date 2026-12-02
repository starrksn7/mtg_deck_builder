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
 * 1. do more testing to see if anything else needs fixed or changed
 *    a. got an error when trying to create an alphinaud deck. Seems like it's an issue with "partner with" commanders
 *    b. trying to add a lot of cards to a deck all at once seems to stall out and I need to figure out why. Did i
 *       have too many cards in the request and the error message didn't display?
 *       i. adding cards that couldn't be found didnt' seem to be the problem. I found that trying to add a single card
 *          that couldn't be found did bring up the banner and did not cause the same problem as in point b.
 *      ii. I fixed the first problem, but found that the color identity check is not correctly adding the partner to the
 *          deck's color identity
 *    c. a kodama deck seems to be detecting a second face on a card that doesn't have one
 * 2. create a readme with instructions
 * 3. would it be worth making this live on aws? Not sure what the cost would be or if there are free options
 *    for small usage.
 * 4. can i add counts to the types in the single deck page
 */