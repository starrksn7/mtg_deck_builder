#BrainstorMTG
Welcome to BrainstorMTG, my Magic: The Gathering commander deck building app. The aim of this project is to continue using my skills outside of the workplace while also building something tied in with a hobby of mine, playing MTG in its most popular format.

At this time, the app only works locally. Data would also be stored locally, so some information below could differe based on what users are building on their devices.

##Create an account
Currently all users are required to create an account to use the service. Accounts use emails and passwords, which are hashed when saved, and JSON Web Tokens to authorize users who have logged in.

##Home
This page features a general card search and display of the top ten most popular commanders on the app

###General Search
This feature appears in a number of places, but is front and center here. This returns general results based on the name of the cards. 

####Example
A search like "doc" would return any card with that term in it, like "Doctor Doom" or "Dockside Extortionist", but will also return results like "Frilled Oculus".

###Top Ten Commanders
This section of the home page displays the top ten most built commander decks. This is aggregated from the api and can change based mostly on what users are building.

##My Decks

###Individual Decks

####Commander legal cards only
####Previewing cards
####Active Pricing
####Adding cards to a deck
####Test with a sample hand

##Create A Deck

###Commander Search
###Creating a deck with a second commander
