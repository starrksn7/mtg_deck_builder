import api from '../api/axios';
import { useState, useEffect, useMemo } from 'react'
import { 
    replaceTextWithManaSymbols, 
    duplicateCardCheck, 
    colorIdentityCheck, 
    calculateManaCurve, 
    getRarities, 
    groupCardsByType,
    formatManaCost
} from '../helperFunctions'
import { useParams } from 'react-router-dom';
import '../App.css';
import { BarChart } from '../charts/barChart';
import { PieChart } from '../charts/pieChart';
import { FiRefreshCw } from "react-icons/fi";
import { Loader } from '../search/loader';
import { SampleHand } from './sampleHand';

export function SingleDeck() {
    const { deckId } = useParams();
    const [cardList, setCardList] = useState([]);
    const [previewCardId, setPreviewCardId] = useState(null);
    const [confirmingCardId, setConfirmingCardId] = useState(null);
    const [deckNotFound, setDeckNotFound] = useState(false);
    const [collectionList, setCollectionList] = useState('');
    const [collectionTooBigError, setCollectionTooBigError] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showBackSide, setShowBackSide] = useState(false);
    const [cardsNotFound, setCardsNotFound] = useState([]);
    const [bannerImage, setBannerImage] = useState('');
    const [updateError, setUpdateError] = useState('');
    const [showBannerModal, setShowBannerModal] = useState(false);
    const [selectedBannerImage, setSelectedBannerImage] = useState('');
    const [isPartner, setIsPartner] = useState(false);
    const [partnerColorIdentity, setPartnerColorIdentity] = useState('');
    const [partnerId, setPartnerId] = useState('');
    const [hasRulebreaker, setHasRulebreaker] = useState(false);
    const [sampleHand, setSampleHand] = useState([]);
    const [colorIdentity, setColorIdentity] = useState('');
    const [bannedCardNames, setBannedCardNames] = useState([]);
    const [bannedList, setBannedList] = useState([]);
    const foundBannedCards = [];

    const groupedCards = useMemo(() => {
        return groupCardsByType(cardList);
    }, [cardList]);

    const duplicatedCardsArray = useMemo(() => {
        return duplicateCardCheck(cardList);
    }, [cardList]);

    const mismatchedArray = useMemo(() => {
        return colorIdentityCheck(cardList);
    }, [cardList]);

    const manaCurve = useMemo(() => {
        return calculateManaCurve(cardList);
    }, [cardList]);

    const rarities = useMemo(() => {
        return getRarities(cardList);
    }, [cardList]);

    const deckPrice = useMemo(() => {
        return cardList.reduce((sum, card) => {
            if (card.type.includes('Basic Land')) return sum;
            return sum + card.price;
        }, 0);
    }, [cardList]);

    const commander = useMemo(() => {
        return cardList.find(card => card.name === card.deckCommander);
    }, [cardList]);

    const deckName = useMemo(() => {
        return cardList.length > 0 ? cardList[0].deckName : '';
    }, [cardList]);

    const deckQuantity = useMemo(() => {
        return cardList.reduce((sum, card) => {
            return sum + card.quantity;
        }, 0)
    }, [cardList])

    useEffect(() => {
        if (commander) setHasRulebreaker(commander.oracleText.includes('Rulebreaker'));
    }, [commander])

    const renderOrder = [
    'Commander',
    'Creatures',
    'Enchantments',
    'Instants',
    'Sorceries',
    'Artifacts',
    'Planeswalkers',
    'Battles',
    'Lands'
    ];

    useEffect(() => {
        const fetchDeck = async () => {
            try {
                setLoading(true);

                const res = await api.get(`/decks`, {
                    params: {
                        deckId
                    }
                });
                
                const deckData = res.data.deckData
                const metadata = res.data.metadata;
                setCardList(deckData);
                setBannerImage(metadata.bannerImage);
                setSelectedBannerImage(metadata.bannerImage);
                setIsPartner(metadata.isPartner);
                setPartnerColorIdentity(metadata.partnerColorIdentity);
                setPartnerId(metadata.partnerId);
                setColorIdentity(metadata.colorIdentity)
                setDeckNotFound(false);

                const bannedList = await api.get(`/card/getBannedList`);
                const bannedCards = JSON.parse(bannedList.data);
                const bannedCardNames = bannedCards.data.map(card => card.name.toLowerCase());
                setBannedCardNames(bannedCardNames);

            } catch (e) {
                console.log("Deck not found", e);
                setDeckNotFound(true);
            } finally {
                setLoading(false);
            }
        };

        fetchDeck();
    }, [deckId]);

    useEffect(() => {
        setShowBackSide(false);
    }, [previewCardId]);

    const deleteFromDeck = async (card) => {
        const res = await api.delete('/decks/remove', { data: {
            deckId: deckId, 
            cardDto: {
                scryfallId: card.scryfallId
                }
            }
        })
        if (res.status === 200) {
            setCardList(prev =>
                prev.filter(c => c.scryfallId !== card.scryfallId)
            );
            setConfirmingCardId(null);
        }

        setPreviewCardId(commander.scryfallId);
    }

    const cancelDelete = () => {
        setConfirmingCardId(null)
    }

    const handleDelete = (card) => {
        setConfirmingCardId(card.scryfallId)
    }

    //the problem for the scryfall add collection error is because 
    //this is sending 99 entries after it adds everything. Is there
    //a way to paginate the results, or send a partial set, then another
    //afterward until all results are sent?
    const handleAddCollection = async () => {
        setLoading(true);
        const identifiersArray = collectionList.split(/\r?\n/).filter(line => line.trim() !== "");

        if (identifiersArray.length > 75){
            setCollectionTooBigError(true);
            return;
        }

        setCollectionTooBigError(false);

        let identifiers = []

        identifiersArray.forEach((item) => {
            const firstSpace = item.indexOf(" ");

            let amount = item.substring(0, item.indexOf(' '));
            let cardName = item.substring(item.indexOf(' ') + 1);

            if (firstSpace === -1){
                amount = 1;
                cardName = item;
            } else {
                const amountStr = item.substring(0, firstSpace).trim();
                const parsedAmount = parseInt(amountStr, 10);

                if (isNaN(parsedAmount) || parsedAmount < 1) {
                    // treating an invalid number as the card name
                    amount = 1;
                    cardName = item;
                } else {
                    amount = parsedAmount;
                    cardName = item.substring(firstSpace + 1).trim();
                }
            }
            const isCardBanned = bannedCardNames.includes(cardName.toLowerCase());
            if (isCardBanned) foundBannedCards.push(cardName);
            
            for(let i = 1; i <= amount; i++){
                identifiers.push({name: cardName})
            }
            
        })
        setBannedList([...new Set(foundBannedCards)]);
        const cardSearchDTO = { 
            deckId,
            identifiers
        }

        const response = await api.post('/decks/addCollection', cardSearchDTO)

        if (response.status === 200) {
            setCardsNotFound(response.data);
            const res = await api.get(`/decks`, {
                params: {
                    deckId
                }
            });
            setCardList(res.data.deckData);
        }

        setLoading(false);
        setCollectionList('');
    }

    const handleChange = (e) => {
        setCollectionList(e.target.value)
    }

    function DeleteConfirmationModal({ card, onCancel, onConfirm }) {
        return (
            <div className="modal-overlay">
                <div className="modal-content">
                    <h2>Confirm Deletion</h2>
                    <p>Are you sure you want to delete <strong>{card.name}</strong> from this deck?</p>
                    <div className="modal-buttons">
                        <button className="delete-button" onClick={() => onConfirm(card)}>Delete</button>
                        <button className="cancel-button" onClick={onCancel}>Cancel</button>
                    </div>
                </div>
            </div>
        );
    }

    const updateDeck = async () => {
        setUpdateError('');

        const requestBody = {
            deckId,
            deckName,
            commander: commander.name,
            isPartner,
            colorIdentity,
            bannerImage: selectedBannerImage,
            partnerId,
            partnerColorIdentity,
        };

        try {
            const response = await api.put('/decks/update', requestBody);

            if (response.status === 200) {
                setBannerImage(selectedBannerImage);
                setShowBannerModal(false);
            } else {
                setUpdateError('Failed to update deck.');
                setShowBannerModal(false);
            }
            
        } catch (error) {
            setUpdateError(
                error.response?.data?.message ||
                'An error occurred while updating the deck.'
            );
            setShowBannerModal(false);
        }
    };

    const openBannerModal = () => {
        setSelectedBannerImage(bannerImage);
        setShowBannerModal(true);
    };

    const cancelBannerChange = () => {
        setSelectedBannerImage('');
        setShowBannerModal(false);
    };

    const previewCard = previewCardId
        ? cardList.find(c => c.scryfallId === previewCardId)
        : commander;

    const previewImage = showBackSide && previewCard?.backSideImage
    ? previewCard.backSideImage
    : previewCard?.imageLink;

    if (deckNotFound) {
        return (
            <div>
                Deck not found
            </div>
        )
    }

    if (loading) {
        return <Loader />;
    }

    const generateSampleHand = () => {
        const listWithoutCommander = cardList.filter(
            card => card.scryfallId !== commander?.scryfallId
        );
        //put all of the image links into an array so it totals 99
        const the99 = listWithoutCommander.flatMap(card =>
            Array(card.quantity).fill(card.imageLink)
        );
        //shuffle the order
        for (let i = the99.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [the99[i], the99[j]] = [the99[j], the99[i]];
        }
        //get the first 7 cards
        setSampleHand(the99.slice(0, 7));

    }
    
    return (
        <div>
            {collectionTooBigError && <div className="error">Users may only submit 75 cards at a time.</div>}
            <div className="deck-page">
                <div className="intro">
                    <div className="deck-info">
                        <div className="deck-meta">
                            <h1 className="deckName-row">{deckName}</h1>
                            <h4 className="deckPrice">
                            Total cost: ${Number(deckPrice).toFixed(2)}
                            </h4>
                        </div>
                        <div className="rarity-block">
                            <div>commons: {rarities.get('common')}</div>
                            <div>uncommons: {rarities.get('uncommon')}</div>
                            <div>rares: {rarities.get('rare')}</div>
                            <div>mythics: {rarities.get('mythic')}</div>
                        </div>
                    </div>
                    <div className="banner-image">
                        <img
                            src={bannerImage}
                            alt="Banner"
                        />

                        <div
                            className="change-banner-overlay"
                            onClick={openBannerModal}
                        >
                            Change Banner Image
                        </div>
                    </div>
                </div>
                <div className="charts-row">
                    {manaCurve.length > 0 && <BarChart manaValues={manaCurve} />}
                    {cardList.length > 0 && <PieChart groupedCards={groupedCards}/>}
                </div>
                <div className="deck-legality">
                    {duplicatedCardsArray.length > 0 && (
                        <div className="deck-error">
                            <strong>Deck is not legal. There are duplicates of the following card(s)</strong>
                            {duplicatedCardsArray.map((item, i) => (
                            <div key={i}>{item}</div>
                            ))}
                        </div>
                    )}
                    {!hasRulebreaker && mismatchedArray.length > 0 && (
                        <div className="deck-error">
                            <strong>Deck is not legal due to the card(s) below not being the correct color identity</strong>
                            {mismatchedArray.map((item, i) => (
                            <div key={i}>{item}</div>
                            ))}
                        </div>
                    )}
                    {deckQuantity > 100 && (
                        <div className="deck-error">
                            <strong>Deck is not legal. There is a total of {deckQuantity} cards. A deck should have 100.</strong>
                        </div>
                    )}
                    {deckQuantity < 100 && (
                        <div className="deck-error">
                            <strong>Deck is not legal. There are {deckQuantity} cards. A deck should have 100. </strong>
                        </div>
                    )}
                    {cardsNotFound.length >= 1 && (
                        <div className="deck-error">
                            <strong>Not all cards in your list could be added to the deck. Cards not added are:</strong>
                            {cardsNotFound.map((item, i) => (
                            <div key={i}>{item}</div>
                            ))}
                        </div>
                    )}
                    {bannedList.length >= 1 && (
                        <div className="deck-error">
                            <strong>Some of the cards you are attempting to add to your deck are banned in Commander:</strong>
                            {bannedList.map((item, i) => (
                            <div key={i}>{item}</div>
                            ))}
                        </div>
                    )}
                    {updateError && (
                        <div className="deck-error">
                            {updateError}
                        </div>
                    )}
                    {showBannerModal && (
                        <BannerImageModal
                            currentImage={bannerImage}
                            selectedImage={selectedBannerImage}
                            cardList={cardList}
                            onSelect={setSelectedBannerImage}
                            onSave={updateDeck}
                            onCancel={cancelBannerChange}
                        />
                    )}
                </div>
                <div className="content-row">
                    <div className="left-panel">
                        <div className="preview-panel">
                            <div className="preview-inner">
                                <div className="preview-image-wrapper">
                                    {previewCard?.gameChanger && (
                                        <div className="game-changer-label">
                                            GC
                                        </div>
                                    )}

                                    <img
                                        src={previewImage}
                                        alt="Card preview"
                                    />

                                    {previewCard?.backSideImage && (
                                        <button
                                        className="flip-card-button"
                                        onClick={() => setShowBackSide(prev => !prev)}
                                        >
                                        <FiRefreshCw size={20}/>
                                        </button>
                                    )}
                                </div>

                                    {previewCard && (
                                    <button
                                        className="preview-delete-button"
                                        onClick={() => handleDelete(previewCard)}
                                    >
                                        Delete From Deck
                                    </button>
                                    )}
                            </div>
                        </div>
                        <form className="collection-form">
                            <textarea 
                                value={collectionList}
                                onChange={handleChange}
                                placeholder="Add cards to deck"
                            />
                            <button type="button" onClick={handleAddCollection}>
                            Submit
                            </button>
                        </form>
                    </div>
                    <div className="cards-container">
                        {renderOrder.map((type) => {
                            const cards = groupedCards[type];
                            let cardCount;
                            if (groupedCards[type]){
                                cardCount = cards.reduce((total, singleCard) =>{
                                    return total + singleCard.quantity;
                                }, 0)
                            }

                            if (!cards || cards.length === 0) return null;

                            return (
                                <div key={type} className="card-group">
                                    <h4 className="card-group-title">{type} ({cardCount})</h4>
                                        {cards.map((card, index) => (
                                            <div
                                                key={`${card.name}-${type}`} 
                                                className="card-preview-wrapper"
                                                onMouseEnter={() => setPreviewCardId(card.scryfallId)}
                                                >
                                                <div className="card">
                                                    <div className="card-row">
                                                        <span className="card-qty">{card.quantity}</span>

                                                        <span className="card-name">
                                                            {card.name}
                                                        </span>
                                                        <span
                                                            className="card-cost"
                                                            dangerouslySetInnerHTML={{
                                                                __html: replaceTextWithManaSymbols(formatManaCost(card)),
                                                            }}
                                                        />
                                                        {!card.type.includes('Basic Land') && (
                                                        <span className="card-price">
                                                            ${card.price.toFixed(2)}
                                                        </span>
                                                        )}
                                                    </div>
                                                    {confirmingCardId === card.scryfallId && (
                                                        <DeleteConfirmationModal
                                                            card={card}
                                                            onCancel={cancelDelete}
                                                            onConfirm={deleteFromDeck}
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            );
                        })}
                    </div>
                </div>
                <div className="sample-hand-section">
                    <h2>Test your opening hand</h2>
                    <button onClick={generateSampleHand}>
                        Draw Sample Hand
                    </button>
                    <SampleHand sampleHand={sampleHand}/>
                </div>
            </div>
        </div>
    );


    function BannerImageModal({
        currentImage,
        selectedImage,
        cardList,
        onSelect,
        onSave,
        onCancel
    }) {
        const availableImages = [
            ...new Map(
                cardList
                    .filter(card => card.imageLink)
                    .map(card => [card.imageLink, card])
            ).values()
        ];

        return (
            <div className="modal-overlay">
                <div className="modal-content banner-modal">
                    <h2>Change Banner Image</h2>

                    <div className="banner-preview">
                        <img
                            src={selectedImage || currentImage}
                            alt="Selected banner"
                        />
                    </div>

                    <div className="banner-selection-grid">
                        {availableImages.map(card => (
                            <img
                                key={card.scryfallId}
                                src={card.fullArtLink}
                                alt={card.name}
                                className={`banner-option ${
                                    selectedImage === card.fullArtLink
                                        ? 'selected'
                                        : ''
                                }`}
                                onClick={() => onSelect(card.fullArtLink)}
                            />
                        ))}
                    </div>

                    <div className="modal-buttons">
                        <button
                            className="delete-button"
                            onClick={onSave}
                        >
                            Save
                        </button>

                        <button
                            className="cancel-button"
                            onClick={onCancel}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        );
    }
}