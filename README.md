# BrainstorMTG
Welcome to BrainstorMTG, my Magic: The Gathering commander deck building app. The aim of this project is to continue using my skills outside of the workplace while also building something tied in with a hobby of mine, playing MTG in its most popular format.

At this time, the app only works locally. Data would also be stored locally, so some information below could differ based on what users are building on their devices.

## Create an account
Currently all users are required to create an account to use the service. Accounts use emails and passwords, which are hashed when saved, and JSON Web Tokens to authorize users who have logged in.

## Home
This page features a general card search and display of the top ten most popular commanders on the app

### General Search
This feature appears in a number of places, but is front and center here. This returns general results based on the name of the cards. 

Any results that are returned by this search that are banned in commander will have a banned label appear over the card.

#### Single Cards
If a user selects one of the cards from the general search, if the results return only one card, or if the search is an exact match to a single card, the user is redirected to a single card page.

That page displays the cards image, rulings and other card information. It will also have a banned label over the card if it is not banned in commmander. There will also be a Game Changer label that appears in the card information if the card is on the game changer list.

#### Example
A search like "doc" would return any card with that term in it, like "Doctor Doom" or "Dockside Extortionist", but will also return results like "Frilled Oculus".

### Top Ten Commanders
This section of the home page displays the top ten most built commander decks. This is aggregated from the api and can change based mostly on what users are building.

## My Decks
This focuses on the user's individual decks that they've created, it displays the commander's image along with the deck name and the option to delete the deck if they desire.

### Individual Decks
Selecting one of these decks will take you to the individual deck page. At the top, it displays the deck's title, the distribution of rarities among the cards, and has a customizable banner that allows users to set an image for the banner. The choices are the full art images of cards that are added to the deck. This does cause an issue with cards that have different layouts, like saga, but other websites have this problem too. 

Under that, there are two charts: a bar chart that shows the mana curve for the deck and a pie chart that shows the breakdown of how many of each card type there is in the deck.

Then there's the deck list itself. This separates the cards into categories by type and includes the number of each card type and orders them by the cards' mana costs.

Cards also include a price, which is pulled from scryfall, so it displays their most up to date price for that specific card.

Users can preview the card by hovering on it, and if they wish to delete it there's an option to do that. If the card is on the Game Changers list, a small ribbon will appear in the top left hand corner of the preview with a "GC" label.

If a deck is not lega, due to a mismatched color identity or incorrect amount of cards in the deck, the user will be notified by a banner at the top of card listing.

#### Adding cards to a deck
Users can also add cards to the deck by using the add collection option below the card preview. There are a variety of ways that users can add cards to the deck using this. It accepts the following formats:

```text
black lotus
1 black lotus
12 black lotus
```

This function will only permit the user to add cards that are legal in commander. If a user tries to add a card to the deck that isn't legal, they will be notified with a banner at the top of the card listing. If they try to add a card that could not be found, they will also be notified by a banner message.

#### Test with a sample hand
Users can test a sample hand with this option, it will show a random selection of 7 cards from the deck and take into account the quantity of each one, so any card that is permitted to have more than one of in the deck will be represented correctly.

## Create A Deck
Creating a deck will allow users to search in multiple ways and provide special circumstances to create a deck with multiple commanders.

### Commander Search
This search will bring results based on your keyword that matches possible commanders by name. You can also do a search based on colors in the commanders' color identity. This will return every legal commander in the selected colors for the user to browse.

### Creating a deck with a second commander
If the user selects a commander that permits a second commander to be added, such as when one commander has "Choose a background" or "Partner", they will be sent to a second screen before the deck is created. There they will be able to pick another commander that matches the criteria from the first depending on the keyword used. For example, if the commander has "Choose a background" the new screen will show options for backgrounds. The same goes for partner and the variations of partner that make this more limited, like "Partner-friends forever" or "Partner-Father and son". In the case of "Partner with", since that keyword names a singl card the original commander can partner with, the partner is automatically added. So, if a user selects Alisaie Leveilleur as their commander, then Alphinaud Leveilleur will automatically be added to the deck and the color identity of the deck will reflect the second commander's color identity.
