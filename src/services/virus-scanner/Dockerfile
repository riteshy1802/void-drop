FROM amazonlinux:2023

WORKDIR /home/build

RUN set -e

RUN echo "Prepping Slimmed ClamAV 1.5.2 and Python 3.12 Environment"

# 1. Base Utilities (Added findutils for easier cleanup)
RUN dnf update -y
RUN dnf install -y cpio dnf-plugins-core zip tar gzip shadow-utils gcc findutils binutils

# 2. Python 3.12 Installation
RUN dnf install -y python3.12 python3.12-devel python3-pip

# 3. Directory Structure
RUN mkdir -p bin lib var/lib/clamav python/lib/python3.12/site-packages
RUN chmod -R 777 var/lib/clamav

# 4. Install ClamAV 1.5.2 from Manual Download
COPY clamav-1.5.2.linux.x86_64.rpm .
RUN rpm2cpio clamav-1.5.2.linux.x86_64.rpm | cpio -vimd

# 5. Shared Libraries
RUN dnf download --arch x86_64 \
    json-c pcre2 libtool-ltdl libxml2 bzip2-libs xz-libs \
    gnutls nettle openldap nss libssh2
RUN for rpm in *.rpm; do rpm2cpio $rpm | cpio -vimd; done

# 6. Python Requirements (CRITICAL: Remove boto3 from requirements.txt first!)
COPY ./requirements.txt .
RUN python3.12 -m ensurepip --upgrade
RUN python3.12 -m pip install --upgrade pip
RUN python3.12 -m pip install -r requirements.txt -t python/lib/python3.12/site-packages/

# 7. Organization
COPY ./freshclam.conf .
RUN find usr/ -name clamscan -exec cp {} bin/ \;
RUN find usr/ -name freshclam -exec cp {} bin/ \;
RUN chmod +x bin/clamscan bin/freshclam

RUN find usr/ -name "libclamav.so*" -exec cp {} lib/ \;
RUN find usr/ -name "libfreshclam.so*" -exec cp {} lib/ \;
RUN cp -R usr/lib64/* lib/ || true
RUN cp -R usr/local/lib64/* lib/ || true
RUN cp freshclam.conf bin/freshclam.conf

# 8. Copy AL2023 System Libs (Reduced list to only the essentials)
RUN cp /lib64/libcurl* lib/ && \
    cp /lib64/libcrypt* lib/ && \
    cp /lib64/libssl* lib/ && \
    cp /lib64/libcrypto* lib/ && \
    cp /lib64/libz* lib/ && \
    cp /lib64/libidn2* lib/ && \
    cp /lib64/libnghttp2* lib/

# 9. Aggressive Slimming (The "Magic" part)
# Remove debug symbols from binaries and libraries (saves ~20-40MB)
RUN strip bin/clamscan bin/freshclam lib/*.so* || true

# Remove Python bloat: caches, tests, and documentation
RUN find python/ -name "__pycache__" -type d -exec rm -rf {} + || true
RUN find python/ -name "*.dist-info" -type d -exec rm -rf {} + || true
RUN find python/ -name "*.egg-info" -type d -exec rm -rf {} + || true
RUN find python/ -name "tests" -type d -exec rm -rf {} + || true

# Remove static libraries
RUN find lib/ -name "*.a" -delete || true

# 10. Final Zip
RUN zip -r9 clamav_lambda_layer.zip bin lib var python