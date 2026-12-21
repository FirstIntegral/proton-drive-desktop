#!/bin/sh
exec electron --ozone-platform-hint=auto /usr/lib/proton-drive-desktop/app.asar "$@"
