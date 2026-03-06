import pc from 'picocolors';

let verboseEnabled = false;

export function setVerbose(enabled: boolean): void {
  verboseEnabled = enabled;
}

export const logger = {
  info(message: string): void {
    console.log(pc.blue('ℹ'), message);
  },
  warn(message: string): void {
    console.log(pc.yellow('⚠'), message);
  },
  error(message: string): void {
    console.error(pc.red('✖'), message);
  },
  debug(message: string): void {
    if (verboseEnabled) {
      console.log(pc.gray('●'), pc.gray(message));
    }
  },
  success(message: string): void {
    console.log(pc.green('✔'), message);
  },
};
