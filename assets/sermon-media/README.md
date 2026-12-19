# Church sermon media assets

This directory is for recordings owned or properly licensed by Point Township Church.

1. Obtain the original recording from an authorized church account or storage location.
2. Confirm music, speaker, audience, and participant permissions for online publication. Obtain parental/guardian approval for identifiable minors.
3. Prepare the file with `bash scripts/prepare-church-media.sh /path/to/recording.mp4`.
4. Add the generated media file and its poster to this directory in GitHub (the script prints the output paths).
5. In Pages CMS, add a sermon record and use the path beginning `assets/sermon-media/` in `media_url`. Supply the title, speaker, date and Scripture reference, then set `approved` only after church leadership confirms publication.
6. The CI builder includes approved recordings in `data/church.sqlite`; `media.html` plays MP4/WebM and MP3/M4A/Ogg/WAV in browser-native controls.

The preparation helper does not download Facebook videos, fetch private content, upload recordings, or publish changes automatically. Never commit pastoral counselling recordings, private prayer content, or recordings without rights and consent.
