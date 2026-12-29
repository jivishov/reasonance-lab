# Reasonance Lab

**Software for understanding.**

A portfolio of projects by Dr. Emil Jivishov, exploring AI and learning, chemistry and science, robotics and hardware, and developer tools.

[Explore the portfolio at reasonance.az](http://reasonance.az/)

*Reasonance* is the amplification an idea gains when reasoning is iterated until it rings true.

## HeadPain Studio

[Open the project and video](https://reasonance.az/#headpain-studio) · [Studio source](https://github.com/jivishov/headpain_studio)

The Science listing and player are in `index.html`. The player uses the 40-second web edition and poster in `assets/headpain-studio/`. The MP4 keeps its original credits and educational warning. Replace the MP4 and poster together when the studio tour changes.

The HeadPain Studio feature shares VirtualLab’s GA4 web stream. The integration reads `data-ga4-id` on `#headpain-studio`. Only a public web stream measurement ID belongs there. Leaving it empty disables the tag. The project asks visitors before loading Analytics and respects Global Privacy Control and Do Not Track. No tracking code is added to the standalone studio.

For HeadPain Studio reports, filter event names by the `headpain_` prefix. Each custom event includes `project=headpain_studio`. The shared stream can also include standard events from Google Analytics. The custom video events count each milestone once per page load, including when someone replays the tour.

| Portfolio event | When it fires |
| --- | --- |
| `headpain_view` | At least 30% of the feature enters view, once per page load |
| `headpain_open`, `headpain_code` | A visitor clicks an app or source link. The `placement` parameter identifies the feature or the project index. |
| `headpain_tour_link` | The index link takes a visitor to the tour |
| `headpain_video_start` | The video starts playing |
| `headpain_video_progress` | The viewer watches 25%, 50% or 75% of the video, recorded in `video_percent` |
| `headpain_video_complete` | Playback reaches the end |
