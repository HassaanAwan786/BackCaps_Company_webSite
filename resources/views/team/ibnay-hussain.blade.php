@php
    $img = fn (string $file) => asset("assets/site/{$file}");

    // Name, text, tools, website
    $projects = [
        'gxg-trade' => ['GXG Trade', 'A trading platform with live market data from the VertexFX APIs, and a custom CRM behind it.', 'React, Inertia.js, Laravel', 'https://gxgtrade.com'],
        'yorkshire-chai' => ['Yorkshire Chai', 'An online shop for a tea brand, designed and built to get people from the first photo to the checkout.', 'React, Tailwind CSS', 'http://yorkshirechaii.co.uk/'],
        'document-organiser' => ['Document Organiser', 'The API behind a file storage app: email and social sign-in, and files that stay in sync.', 'Laravel, Sanctum, MySQL', null],
        'sunnis4marriage' => ['Sunnis4Marriage', 'Faster database work for a matchmaking app. I rewrote complex SQL queries and turned old code into clean Eloquent models.', 'PHP, Eloquent, SQL', null],
    ];

    // The pictures circling the portrait, with their size
    $orbit = [
        'gxg-trade' => [860, 497],
        'document-organiser' => [273, 560],
        'yorkshire-chai' => [826, 560],
        'sunnis4marriage' => [260, 560],
    ];

    $jobs = [
        ['BackCaps', 'Team lead', 'January 2025 to now', 'Hybrid, London', 'I lead the web projects, from planning the architecture to getting the finished product live with the team.'],
        ['Freelance', 'Full-stack developer', 'October 2025 to now', 'Remote', 'Websites and web apps for clients including Nova Designs Studio, Ellwood Capitals and Grow Up Tech Solutions.'],
        ['Wondelo', 'Mid-level Laravel developer', 'December 2024 to now', 'Hybrid, Birmingham', 'Backend features in Laravel, Eloquent and REST APIs, planned with the business in each sprint.'],
        ['Grow Up Tech Solutions', 'Junior Laravel developer, internship', 'October 2024', 'On site, Rawalpindi', 'Database migrations, sign-in and routing in PHP and Laravel.'],
    ];

    $stack = [
        ['laravel', 'Laravel', 'M23.642 5.43a.364.364 0 01.014.1v5.149c0 .135-.073.26-.189.326l-4.323 2.49v4.934a.378.378 0 01-.188.326L9.93 23.949a.316.316 0 01-.066.027c-.008.002-.016.008-.024.01a.348.348 0 01-.192 0c-.011-.002-.02-.008-.03-.012-.02-.008-.042-.014-.062-.025L.533 18.755a.376.376 0 01-.189-.326V2.974c0-.033.005-.066.014-.098.003-.012.01-.02.014-.032a.369.369 0 01.023-.058c.004-.013.015-.022.023-.033l.033-.045c.012-.01.025-.018.037-.027.014-.012.027-.024.041-.034H.53L5.043.05a.375.375 0 01.375 0L9.93 2.647h.002c.015.01.027.021.04.033l.038.027c.013.014.02.03.033.045.008.011.02.021.025.033.01.02.017.038.024.058.003.011.01.021.013.032.01.031.014.064.014.098v9.652l3.76-2.164V5.527c0-.033.004-.066.013-.098.003-.01.01-.02.013-.032a.487.487 0 01.024-.059c.007-.012.018-.02.025-.033.012-.015.021-.03.033-.043.012-.012.025-.02.037-.028.014-.01.026-.023.041-.032h.001l4.513-2.598a.375.375 0 01.375 0l4.513 2.598c.016.01.027.021.042.031.012.01.025.018.036.028.013.014.022.03.034.044.008.012.019.021.024.033.011.02.018.04.024.06.006.01.012.021.015.032zm-.74 5.032V6.179l-1.578.908-2.182 1.256v4.283zm-4.51 7.75v-4.287l-2.147 1.225-6.126 3.498v4.325zM1.093 3.624v14.588l8.273 4.761v-4.325l-4.322-2.445-.002-.003H5.04c-.014-.01-.025-.021-.04-.031-.011-.01-.024-.018-.035-.027l-.001-.002c-.013-.012-.021-.025-.031-.04-.01-.011-.021-.022-.028-.036h-.002c-.008-.014-.013-.031-.02-.047-.006-.016-.014-.027-.018-.043a.49.49 0 01-.008-.057c-.002-.014-.006-.027-.006-.041V5.789l-2.18-1.257zM5.23.81L1.47 2.974l3.76 2.164 3.758-2.164zm1.956 13.505l2.182-1.256V3.624l-1.58.91-2.182 1.255v9.435zm11.581-10.95l-3.76 2.163 3.76 2.163 3.759-2.164zm-.376 4.978L16.21 7.087 14.63 6.18v4.283l2.182 1.256 1.58.908zm-8.65 9.654l5.514-3.148 2.756-1.572-3.757-2.163-4.323 2.489-3.941 2.27z'],
        ['react', 'React', 'M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z'],
        ['php', 'PHP', 'M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z'],
        ['mysql', 'MySQL', 'M16.405 5.501c-.115 0-.193.014-.274.033v.013h.014c.054.104.146.18.214.273.054.107.1.214.154.32l.014-.015c.094-.066.14-.172.14-.333-.04-.047-.046-.094-.08-.14-.04-.067-.126-.1-.18-.153zM5.77 18.695h-.927a50.854 50.854 0 00-.27-4.41h-.008l-1.41 4.41H2.45l-1.4-4.41h-.01a72.892 72.892 0 00-.195 4.41H0c.055-1.966.192-3.81.41-5.53h1.15l1.335 4.064h.008l1.347-4.064h1.095c.242 2.015.384 3.86.428 5.53zm4.017-4.08c-.378 2.045-.876 3.533-1.492 4.46-.482.716-1.01 1.073-1.583 1.073-.153 0-.34-.046-.566-.138v-.494c.11.017.24.026.386.026.268 0 .483-.075.647-.222.197-.18.295-.382.295-.605 0-.155-.077-.47-.23-.944L6.23 14.615h.91l.727 2.36c.164.536.233.91.205 1.123.4-1.064.678-2.227.835-3.483zm12.325 4.08h-2.63v-5.53h.885v4.85h1.745zm-3.32.135l-1.016-.5c.09-.076.177-.158.255-.25.433-.506.648-1.258.648-2.253 0-1.83-.718-2.746-2.155-2.746-.704 0-1.254.232-1.65.697-.43.508-.646 1.256-.646 2.245 0 .972.19 1.686.574 2.14.35.41.877.615 1.583.615.264 0 .506-.033.725-.098l1.325.772.36-.622zM15.5 17.588c-.225-.36-.337-.94-.337-1.736 0-1.393.424-2.09 1.27-2.09.443 0 .77.167.977.5.224.362.336.936.336 1.723 0 1.404-.424 2.108-1.27 2.108-.445 0-.77-.167-.978-.5zm-1.658-.425c0 .47-.172.856-.516 1.156-.344.3-.803.45-1.384.45-.543 0-1.064-.172-1.573-.515l.237-.476c.438.22.833.328 1.19.328.332 0 .593-.073.783-.22a.754.754 0 00.3-.615c0-.33-.23-.61-.648-.845-.388-.213-1.163-.657-1.163-.657-.422-.307-.632-.636-.632-1.177 0-.45.157-.81.47-1.085.315-.278.72-.415 1.22-.415.512 0 .98.136 1.4.41l-.213.476a2.726 2.726 0 00-1.064-.23c-.283 0-.502.068-.654.206a.685.685 0 00-.248.524c0 .328.234.61.666.85.393.215 1.187.67 1.187.67.433.305.648.63.648 1.168zm9.382-5.852c-.535-.014-.95.04-1.297.188-.1.04-.26.04-.274.167.055.053.063.14.11.214.08.134.218.313.346.407.14.11.28.216.427.31.26.16.555.255.81.416.145.094.293.213.44.313.073.05.12.14.214.172v-.02c-.046-.06-.06-.147-.105-.214-.067-.067-.134-.127-.2-.193a3.223 3.223 0 00-.695-.675c-.214-.146-.682-.35-.77-.595l-.013-.014c.146-.013.32-.066.46-.106.227-.06.435-.047.67-.106.106-.027.213-.06.32-.094v-.06c-.12-.12-.21-.283-.334-.395a8.867 8.867 0 00-1.104-.823c-.21-.134-.476-.22-.697-.334-.08-.04-.214-.06-.26-.127-.12-.146-.19-.34-.275-.514a17.69 17.69 0 01-.547-1.163c-.12-.262-.193-.523-.34-.763-.69-1.137-1.437-1.826-2.586-2.5-.247-.14-.543-.2-.856-.274-.167-.008-.334-.02-.5-.027-.11-.047-.216-.174-.31-.235-.38-.24-1.364-.76-1.644-.072-.18.434.267.862.422 1.082.115.153.26.328.34.5.047.116.06.235.107.356.106.294.207.622.347.897.073.14.153.287.247.413.054.073.146.107.167.227-.094.136-.1.334-.154.5-.24.757-.146 1.693.194 2.25.107.166.362.534.703.393.3-.12.234-.5.32-.835.02-.08.007-.133.048-.187v.015c.094.188.188.367.274.555.206.328.566.668.867.895.16.12.287.328.487.402v-.02h-.015c-.043-.058-.1-.086-.154-.133a3.445 3.445 0 01-.35-.4 8.76 8.76 0 01-.747-1.218c-.11-.21-.202-.436-.29-.643-.04-.08-.04-.2-.107-.24-.1.146-.247.273-.32.453-.127.288-.14.642-.188 1.01-.027.007-.014 0-.027.014-.214-.052-.287-.274-.367-.46-.2-.475-.233-1.238-.06-1.785.047-.14.247-.582.167-.716-.042-.127-.174-.2-.247-.303a2.478 2.478 0 01-.24-.427c-.16-.374-.24-.788-.414-1.162-.08-.173-.22-.354-.334-.513-.127-.18-.267-.307-.368-.52-.033-.073-.08-.194-.027-.274.014-.054.042-.075.094-.09.088-.072.335.022.422.062.247.1.455.194.662.334.094.066.195.193.315.226h.14c.214.047.455.014.655.073.355.114.675.28.962.46a5.953 5.953 0 012.085 2.286c.08.154.115.295.188.455.14.33.313.663.455.982.14.315.275.636.476.897.1.14.502.213.682.286.133.06.34.115.46.188.23.14.454.3.67.454.11.076.443.243.463.378z'],
        ['inertia', 'Inertia.js', 'M6.901 5.331H0L6.669 12 0 18.669h6.901L13.571 12 6.9 5.331zm10.43 0H10.43L17.099 12l-6.67 6.669h6.902L24 12l-6.669-6.669z'],
        ['tailwindcss', 'Tailwind CSS', 'M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z'],
        ['git', 'Git', 'M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187'],
        ['githubactions', 'GitHub Actions', 'M10.984 13.836a.5.5 0 0 1-.353-.146l-.745-.743a.5.5 0 1 1 .706-.708l.392.391 1.181-1.18a.5.5 0 0 1 .708.707l-1.535 1.533a.504.504 0 0 1-.354.146zm9.353-.147l1.534-1.532a.5.5 0 0 0-.707-.707l-1.181 1.18-.392-.391a.5.5 0 1 0-.706.708l.746.743a.497.497 0 0 0 .706-.001zM4.527 7.452l2.557-1.585A1 1 0 0 0 7.09 4.17L4.533 2.56A1 1 0 0 0 3 3.406v3.196a1.001 1.001 0 0 0 1.527.85zm2.03-2.436L4 6.602V3.406l2.557 1.61zM24 12.5c0 1.93-1.57 3.5-3.5 3.5a3.503 3.503 0 0 1-3.46-3h-2.08a3.503 3.503 0 0 1-3.46 3 3.502 3.502 0 0 1-3.46-3h-.558c-.972 0-1.85-.399-2.482-1.042V17c0 1.654 1.346 3 3 3h.04c.244-1.693 1.7-3 3.46-3 1.93 0 3.5 1.57 3.5 3.5S13.43 24 11.5 24a3.502 3.502 0 0 1-3.46-3H8c-2.206 0-4-1.794-4-4V9.899A5.008 5.008 0 0 1 0 5c0-2.757 2.243-5 5-5s5 2.243 5 5a5.005 5.005 0 0 1-4.952 4.998A2.482 2.482 0 0 0 7.482 12h.558c.244-1.693 1.7-3 3.46-3a3.502 3.502 0 0 1 3.46 3h2.08a3.503 3.503 0 0 1 3.46-3c1.93 0 3.5 1.57 3.5 3.5zm-15 8c0 1.378 1.122 2.5 2.5 2.5s2.5-1.122 2.5-2.5-1.122-2.5-2.5-2.5S9 19.122 9 20.5zM5 9c2.206 0 4-1.794 4-4S7.206 1 5 1 1 2.794 1 5s1.794 4 4 4zm9 3.5c0-1.378-1.122-2.5-2.5-2.5S9 11.122 9 12.5s1.122 2.5 2.5 2.5 2.5-1.122 2.5-2.5zm9 0c0-1.378-1.122-2.5-2.5-2.5S18 11.122 18 12.5s1.122 2.5 2.5 2.5 2.5-1.122 2.5-2.5zm-13 8a.5.5 0 1 0 1 0 .5.5 0 0 0-1 0zm2 0a.5.5 0 1 0 1 0 .5.5 0 0 0-1 0zm12 0c0 1.93-1.57 3.5-3.5 3.5a3.503 3.503 0 0 1-3.46-3.002c-.007.001-.013.005-.021.005l-.506.017h-.017a.5.5 0 0 1-.016-.999l.506-.017c.018-.002.035.006.052.007A3.503 3.503 0 0 1 20.5 17c1.93 0 3.5 1.57 3.5 3.5zm-1 0c0-1.378-1.122-2.5-2.5-2.5S18 19.122 18 20.5s1.122 2.5 2.5 2.5 2.5-1.122 2.5-2.5z'],
    ];

    $schools = [
        ['Software Engineering, bachelor’s degree', 'Capital University of Science and Technology', '2020 to 2024'],
        ['Intermediate, pre-engineering', 'Punjab Group of Colleges, Morgah Campus', '2018 to 2020'],
        ['Matriculation, science', 'Army Public Schools and Colleges, Rawat, Islamabad', '2016 to 2018'],
    ];

    $links = [
        ['Email', 'ibnahussainshah@gmail.com', 'mailto:ibnahussainshah@gmail.com'],
        ['Phone', '+92 319 5119531', 'tel:+923195119531'],
        ['GitHub', 'ibnay-hussain', 'https://github.com/ibnay-hussain'],
        ['LinkedIn', 'ibnayshah', 'https://linkedin.com/in/ibnayshah/'],
    ];

    $title = 'Syed Ibnay Hussain | Full-stack web developer';
    $description = 'Full-stack web lead at BackCaps. I build web apps in Laravel and React, from the database to the finished screen.';
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title }}</title>
    <meta name="description" content="{{ $description }}">
    <meta name="theme-color" content="#ffffff">
    <link rel="canonical" href="{{ route('team.ibnay-hussain') }}">

    <meta property="og:type" content="profile">
    <meta property="og:url" content="{{ route('team.ibnay-hussain') }}">
    <meta property="og:title" content="{{ $title }}">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:image" content="{{ asset('assets/images/team/portfolio/ibnay_img.jpeg') }}">
    <meta name="twitter:card" content="summary_large_image">

    <link rel="icon" type="image/svg+xml" href="{{ $img('mark.svg') }}">
    <link rel="apple-touch-icon" href="{{ $img('touch-icon.png') }}">

    <link rel="preload" as="font" type="font/woff2" href="{{ Vite::asset('resources/fonts/gabarito.woff2') }}" crossorigin>
    <link rel="preload" as="font" type="font/woff2" href="{{ Vite::asset('resources/fonts/instrument-sans.woff2') }}" crossorigin>
    @vite(['resources/css/site.css', 'resources/css/ibnay.css', 'resources/js/site.js'])
</head>
<body>
    <a class="skip" href="#main">Skip to content</a>

    <header class="site-header">
        <div class="wrap">
            <a class="brand" href="{{ route('home') }}">
                <img src="{{ $img('mark-dark.svg') }}" alt="" width="40" height="35">
                BackCaps
            </a>
            <nav class="nav-wide" aria-label="Main">
                <a href="#work">Work</a>
                <a href="#experience">Experience</a>
                <a href="#skills">Skills</a>
                <a class="btn btn-ink" href="#contact">Get in touch</a>
            </nav>
            <details class="nav-small">
                <summary>Menu</summary>
                <nav aria-label="Main">
                    <a href="#work">Work</a>
                    <a href="#experience">Experience</a>
                    <a href="#skills">Skills</a>
                    <a href="#education">Education</a>
                    <a href="#contact">Get in touch</a>
                </nav>
            </details>
        </div>
    </header>

    <main id="main">
        <section class="hero" id="top">
            <div class="wrap">
                <div class="hero-text">
                    <h1>Syed Ibnay Hussain</h1>
                    <p>Full-stack web lead at BackCaps. I build web apps in Laravel and React, from the database to the finished screen.</p>
                    <div class="actions">
                        <a class="btn btn-ink" href="#contact">Get in touch</a>
                        <a class="btn btn-line" href="#work">See my work</a>
                    </div>
                </div>
                <div class="orbit">
                    <div class="scene">
                        <div class="portrait">
                            <img src="{{ $img('ibnay-portrait.webp') }}" alt="Syed Ibnay Hussain" width="731" height="1000" fetchpriority="high">
                        </div>
                        <ul class="ring" aria-hidden="true">
                            @foreach ($orbit as $file => [$width, $height])
                                <li><img src="{{ $img("orbit-{$file}.webp") }}" alt="" width="{{ $width }}" height="{{ $height }}"></li>
                            @endforeach
                        </ul>
                    </div>
                </div>
            </div>
        </section>

        <section class="section wrap" id="work">
            <h2>Projects I’ve worked on</h2>
            <div class="featured">
                @foreach ($projects as $file => [$name, $text, $tools, $site])
                    <article class="{{ $file }}">
                        <div>
                            <h3>{{ $name }}</h3>
                            <p>{{ $text }}</p>
                            <p class="kind">{{ $tools }}</p>
                            @if ($site)
                                <a class="btn btn-white" href="{{ $site }}" target="_blank" rel="noopener" aria-label="Visit the {{ $name }} website">Visit the website</a>
                            @endif
                        </div>
                        <img src="{{ $img("panel-{$file}.webp") }}"
                             srcset="{{ $img("panel-{$file}-640.webp") }} 640w, {{ $img("panel-{$file}.webp") }} 1200w"
                             sizes="(min-width: 700px) 52vw, 92vw"
                             alt="{{ $name }} screens" width="1200" height="1000" loading="lazy" decoding="async">
                    </article>
                @endforeach
            </div>
        </section>

        <section class="peach" id="experience">
            <div class="wrap section">
                <h2>Where I’ve worked</h2>
                <ul class="jobs">
                    @foreach ($jobs as [$company, $role, $period, $place, $text])
                        <li>
                            <p class="when">{{ $period }}<span>{{ $place }}</span></p>
                            <h3>{{ $company }}</h3>
                            <p class="kind">{{ $role }}</p>
                            <p>{{ $text }}</p>
                        </li>
                    @endforeach
                </ul>
            </div>
        </section>

        <section class="section wrap" id="skills">
            <h2>What I build with</h2>
            <ul class="stack">
                @foreach ($stack as [$file, $name, $icon])
                    <li class="on-{{ $file }}">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="{{ $icon }}"/></svg>
                        {{ $name }}
                    </li>
                @endforeach
            </ul>
            <p class="lede">I also work with REST APIs, Blade, Bootstrap, Postman, Swagger, Figma, Jira and Slack.</p>
        </section>

        <section class="peach" id="education">
            <div class="wrap section study">
                <div>
                    <h2>Education</h2>
                    <ul class="schools">
                        @foreach ($schools as [$degree, $school, $years])
                            <li>
                                <h3>{{ $degree }}</h3>
                                <p>{{ $school }}</p>
                                <p>{{ $years }}</p>
                            </li>
                        @endforeach
                    </ul>
                </div>
                <figure class="motto">
                    <blockquote>Still achieving, still pursuing, learn to labor and to wait.</blockquote>
                    <figcaption>Henry Wadsworth Longfellow</figcaption>
                </figure>
            </div>
        </section>

        <section class="wrap section" id="contact">
            <div class="reach">
                <div>
                    <h2>Let’s build something</h2>
                    <p>Tell me what you have in mind. Write, call or find me online.</p>
                </div>
                <ul>
                    @foreach ($links as [$label, $value, $url])
                        <li>
                            <a href="{{ $url }}" @if (str_starts_with($url, 'https')) target="_blank" rel="noopener" @endif>
                                <span>{{ $label }}</span>
                                <strong>{{ $value }}</strong>
                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
                            </a>
                        </li>
                    @endforeach
                </ul>
            </div>
        </section>
    </main>

    <footer class="site-footer">
        <div class="wrap">
            <a class="brand" href="{{ route('home') }}">
                <img src="{{ $img('mark-dark.svg') }}" alt="" width="40" height="35" loading="lazy">
                BackCaps
            </a>
            <nav aria-label="Footer">
                <a href="{{ route('home') }}">Home</a>
                <a href="{{ route('home') }}#work">Our work</a>
                <a href="{{ route('home') }}#team">Team</a>
                <a href="{{ route('home') }}#contact">Contact BackCaps</a>
            </nav>
            <a class="mail" href="mailto:ibnahussainshah@gmail.com">ibnahussainshah@gmail.com</a>
            <p>© {{ date('Y') }} Syed Ibnay Hussain</p>
            <div class="wordmark" aria-hidden="true"><span>Ibnay Hussain</span></div>
        </div>
    </footer>
</body>
</html>
