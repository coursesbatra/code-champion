// Start the app in a second step: this short wait lets Module Federation
// agree on ONE shared copy of React before any component runs.
void import("./bootstrap");

export {};
