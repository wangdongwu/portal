import {
    EmojiPlayContent,
    EMOJI_TYPE
} from 'orionos-eve-core';

export class TrickGroupBean {
    /**
     * 单个表情类型
     */
    public emojiType?: EMOJI_TYPE;
    /**
     * 一组表情类型
     */
    public emojiContent?: EmojiPlayContent[];
    /**
     * 转头动作类型
     */
    public headType: string;

    public constructor(headType: string, emojiType?: EMOJI_TYPE, emojiContent?: EmojiPlayContent[]) {
        this.emojiType = emojiType;
        this.headType = headType;
        this.emojiContent = emojiContent;
    }
}

export const HEAD_BLINK = `[
  {
    "horizontalAngle": 50,  
    "verticalAngle": 64, 
    "verticalMaxSpeed": 20,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  },{
    "horizontalAngle": -50,  
    "verticalAngle": 64, 
    "verticalMaxSpeed": 20,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  },{
    "horizontalAngle": 0,  
    "verticalAngle": 64, 
    "verticalMaxSpeed": 20,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  }
]`;
export const HEAD_SONG = `[
  {
    "horizontalAngle": 50,  
    "verticalAngle": 45, 
    "verticalMaxSpeed": 90,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  },{
    "horizontalAngle": 0,  
    "verticalAngle": 64, 
    "verticalMaxSpeed": 90,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  },{
    "horizontalAngle": -50,  
    "verticalAngle": 45, 
    "verticalMaxSpeed": 90,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  },{
    "horizontalAngle": 0,  
    "verticalAngle": 64, 
    "verticalMaxSpeed": 90,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  }
]`;
export const HEAD_SLEEP = `[
  {
    "horizontalAngle": 0,  
    "verticalAngle": 64, 
    "verticalMaxSpeed": 90,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  },{
    "horizontalAngle": 0,  
    "verticalAngle": 90, 
    "verticalMaxSpeed": 90,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  },{
    "horizontalAngle": 0,  
    "verticalAngle": 64, 
    "verticalMaxSpeed": 90,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  }
  ,{
    "horizontalAngle": 0,  
    "verticalAngle": 90, 
    "verticalMaxSpeed": 90,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  },{
    "horizontalAngle": 0,  
    "verticalAngle": 64, 
    "verticalMaxSpeed": 90,    
    "horizontalMaxSpeed": 80,   
    "horizontalMode": absolute,   
    "verticalMode": absolute
  }
]`;

export const EmojiArrayLockAround: EmojiPlayContent[] = [
    new EmojiPlayContent(
        1,
        [
            EMOJI_TYPE.LOOK_LEFT,
            EMOJI_TYPE.LOOK_RIGHT,
            EMOJI_TYPE.BLINK_NEW,
            EMOJI_TYPE.SMILE_NEW,
            EMOJI_TYPE.NORMAL_NEW
        ],
        undefined,
        [1, 1, 1, 1],
        undefined
    )];

export const mEmojiArray2: EmojiPlayContent[] = [
    new EmojiPlayContent(
        1,
        [
            EMOJI_TYPE.SLEEP

        ],
        undefined,
        [1],
        undefined
    )];

export const mEmojiArray3: EmojiPlayContent[] = [
    new EmojiPlayContent(
        1,
        [
            EMOJI_TYPE.SONG
        ],
        undefined,
        [1],
        undefined
    )];

export const EmojiAvatarNavigation: EmojiPlayContent[] = [
    new EmojiPlayContent(
        1,
        [
            EMOJI_TYPE.NORMAL_NEW,
            EMOJI_TYPE.BLINK_NEW
        ],
        undefined,
        [1, 1, 1, 1],
        undefined
    )];
