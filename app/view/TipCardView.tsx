import React, { Component } from 'react';
import {
    Image,
    ImageBackground,
    StyleSheet,
    View,
    Text,
    Dimensions
} from 'react-native';
import Carousel from 'react-native-snap-carousel';

const { width } = Dimensions.get('screen');

const styles = StyleSheet.create({
    view: {
        position: 'absolute',
        marginTop: 200
    },
    itemView: {
        width: 190,
        height: 75,
        marginLeft: 230
    },
    bubbleView: {
        width: 42.86,
        height: 24.57,
        marginLeft: 24.29
    },
    contentBg: {
        width: 200,
        height: 75,
        alignItems: 'center'
    },
    titleBg: {
        width: 200,
        height: 48.57,
        flexDirection: 'row',
        alignItems: 'center'
    },
    titleIcon: {
        width: 24.57,
        height: 24.57,
        marginLeft: 13.71
    },
    titleText: {
        marginLeft: 10.86,
        color: 'white',
        fontSize: 23
    },
    smallTitleText: {
        marginLeft: 10.86,
        color: 'white',
        fontSize: 18
    },
    containTextSmall: {
        height: 75,
        width: 200,
        color: 'white',
        fontSize: 19,
        textAlignVertical: 'center'
    },
});

export interface TipCardViewProps {
    title: string;
    contents: string[];
}

const TAG = 'TipCardView';

export class TipCardView extends Component<TipCardViewProps> {

    public constructor(props: TipCardViewProps) {
        super(props);
        console.log(TAG, props);
        for(let i = this.props.contents.length - 1; i >= 0; i--) {
            if (this.props.contents[i].length == 0) {
                this.props.contents.splice(i, 1);
            }
        }
        console.log(TAG, this.props.contents);
    }

    public render(): React.ReactChild {
        return (
            <View
                style={styles.view}>
                <Carousel
                    data={this.props.contents}
                    sliderWidth={width}
                    itemWidth={width}
                    renderItem={({ item, index }): any => {
                        return this.renderItem(item, index);
                    }}
                    autoplay={true}
                    loop={true}
                    autoplayInterval={10000}
                    scrollEnabled={false}
                />
            </View>
        );
    }

    private renderItem = (item: string, index: number): React.ReactChild => {
        return (
            <View
                style={styles.itemView}>
                <Image
                    style={styles.bubbleView}
                    source={require('../../img/welcome/tip_card_bubble.png')}
                />
                <ImageBackground
                    style={styles.contentBg}
                    source={require('../../img/welcome/tip_card_bg.png')}>
                    <ImageBackground
                        style={styles.titleBg}
                        source={require('../../img/welcome/tip_card_title_bg.png')}>
                        <Image
                            style={styles.titleIcon}
                            source={require('../../img/welcome/tip_card_title_icon.png')}/>
                        <Text
                            style={this.props.title.length < 10 ? styles.titleText : styles.smallTitleText}>
                            {this.props.title}
                        </Text>
                    </ImageBackground>
                    <Text
                        numberOfLines={3}
                        style={styles.containTextSmall}>
                        {item}
                    </Text>
                </ImageBackground>
            </View>
        );

    };
}
