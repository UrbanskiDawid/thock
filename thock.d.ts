declare namespace thock {
  type Body = 'plastic' | 'deep' | 'marble' | 'bubble' | 'typewriter' | 'linear' | 'tactile' | 'clicky';

  /** Every number defaults to 1. */
  interface Options {
    /** Sound type, 'plastic' by default. */
    body?: Body;
    /** Loudness; 0 mutes. */
    volume?: number;
    /** Amount of random variation; 0 turns it off. */
    vary?: number;
    /** Higher or lower; 2 is an octave up. */
    pitch?: number;
    /** How long each sound rings. */
    length?: number;
    /** More or less treble. */
    bright?: number;
    /** Loudness of the key-up; 0 turns it off. */
    release?: number;
  }

  /** Names of all sound types. */
  const bodies: Body[];
}

/** Adds typing sounds to a text box, or to every text box inside an element or document. Returns a function that removes them. */
declare function thock(element: HTMLElement | Document, options?: thock.Options): () => void;

export = thock;
export as namespace thock;
